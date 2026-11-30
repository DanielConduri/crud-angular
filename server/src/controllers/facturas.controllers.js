import { Op } from 'sequelize';
import { sequelize } from '../database/database.js';
import { Facturas } from '../models/facturas.js';
import { FacturaDetalle } from '../models/factura-detalle.js';
import { Productos } from '../models/productos.js';

const requestError = (status, message) => Object.assign(new Error(message), { status });

const listarFacturas = async (req, res) => {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 20);
    if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100) {
        return res.status(400).json({ status: false, message: 'La página debe ser positiva y el límite debe estar entre 1 y 100.' });
    }

    try {
        const { count, rows } = await Facturas.findAndCountAll({
            attributes: [
                'int_factura_id',
                'str_factura_cliente',
                'dec_factura_subtotal',
                'dec_factura_total',
                'dt_fecha_creacion'
            ],
            order: [['dt_fecha_creacion', 'DESC'], ['int_factura_id', 'DESC']],
            limit,
            offset: (page - 1) * limit
        });

        const invoiceIds = rows.map(invoice => invoice.int_factura_id);
        const details = invoiceIds.length
            ? await FacturaDetalle.findAll({
                where: { int_factura_id: { [Op.in]: invoiceIds } },
                attributes: [
                    'int_factura_id',
                    'int_producto_id',
                    'str_producto_codigo',
                    'str_producto_nombre',
                    'int_cantidad',
                    'dec_precio_unitario',
                    'dec_subtotal'
                ],
                order: [['int_factura_id', 'ASC'], ['int_factura_detalle_id', 'ASC']],
                raw: true
            })
            : [];
        const detailsByInvoice = new Map();

        for (const detail of details) {
            const invoiceDetails = detailsByInvoice.get(detail.int_factura_id) ?? [];
            invoiceDetails.push({
                int_producto_id: detail.int_producto_id,
                str_producto_codigo: detail.str_producto_codigo,
                str_producto_nombre: detail.str_producto_nombre,
                int_cantidad: detail.int_cantidad,
                dec_precio_unitario: detail.dec_precio_unitario,
                dec_subtotal: detail.dec_subtotal
            });
            detailsByInvoice.set(detail.int_factura_id, invoiceDetails);
        }

        return res.json({
            status: true,
            message: 'Facturas obtenidas.',
            body: {
                facturas: rows.map(invoice => ({
                    ...invoice.toJSON(),
                    items: detailsByInvoice.get(invoice.int_factura_id) ?? []
                })),
                page,
                limit,
                total: count,
                totalPages: Math.ceil(count / limit)
            }
        });
    } catch (error) {
        console.error('Error al consultar las facturas:', error);
        return res.status(500).json({ status: false, message: 'No se pudieron consultar las facturas.' });
    }
};

const crearFactura = async (req, res) => {
    const maxTotalCents = 999999999999;
    const cliente = typeof req.body?.cliente === 'string' ? req.body.cliente.trim() : '';
    const items = req.body?.items;

    if (cliente.length > 200) {
        return res.status(400).json({ status: false, message: 'El nombre del cliente no puede superar 200 caracteres.' });
    }
    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ status: false, message: 'Agrega al menos un producto a la factura.' });
    }

    const normalizedItems = [];
    for (const item of items) {
        const productoId = Number(item?.productoId);
        const cantidad = Number(item?.cantidad);
        if (!Number.isInteger(productoId) || productoId < 1 || !Number.isInteger(cantidad) || cantidad < 1) {
            return res.status(400).json({ status: false, message: 'Cada producto debe tener un identificador y una cantidad entera mayor a cero.' });
        }
        normalizedItems.push({ productoId, cantidad });
    }

    const productIds = normalizedItems.map(item => item.productoId);
    if (new Set(productIds).size !== productIds.length) {
        return res.status(400).json({ status: false, message: 'No repitas productos en la factura.' });
    }

    let transaction;

    try {
        transaction = await sequelize.transaction();
        const products = await Productos.findAll({
            where: { int_producto_id: { [Op.in]: productIds } },
            order: [['int_producto_id', 'ASC']],
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (products.length !== normalizedItems.length) {
            throw requestError(404, 'Uno o más productos ya no existen.');
        }

        const productsById = new Map(products.map(product => [product.int_producto_id, product]));
        let totalCents = 0;
        const invoiceLines = normalizedItems.map(item => {
            const product = productsById.get(item.productoId);
            // if (!product || product.str_producto_estado !== 'ACTIVO') {
            //     throw requestError(409, `El producto ${product?.str_producto_nombre ?? item.productoId} no está disponible.`);
            // }

            // const stock = Number(product.int_producto_cantidad);
            // if (!Number.isInteger(stock) || stock < item.cantidad) {
            //     throw requestError(409, `Stock insuficiente para ${product.str_producto_nombre}. Disponible: ${Number.isInteger(stock) ? stock : 0}.`);
            // }

            const unitPriceCents = Math.round(Number(product.int_producto_precio) * 100);
            if (!Number.isSafeInteger(unitPriceCents) || unitPriceCents < 0) {
                throw new Error(`El producto ${product.str_producto_nombre} tiene un precio inválido.`);
            }
            const lineTotalCents = unitPriceCents * item.cantidad;
            totalCents += lineTotalCents;
            if (!Number.isSafeInteger(totalCents) || totalCents > maxTotalCents) {
                throw requestError(400, 'El total de la factura excede el límite permitido.');
            }

            return {
                product,
                cantidad: item.cantidad,
                unitPriceCents,
                lineTotalCents
            };
        });

        const total = (totalCents / 100).toFixed(2);
        const factura = await Facturas.create({
            str_factura_cliente: cliente || 'Consumidor final',
            dec_factura_subtotal: total,
            dec_factura_total: total
        }, { transaction });

        await FacturaDetalle.bulkCreate(invoiceLines.map(line => ({
            int_factura_id: factura.int_factura_id,
            int_producto_id: line.product.int_producto_id,
            str_producto_codigo: line.product.str_producto_codigo,
            str_producto_nombre: line.product.str_producto_nombre,
            int_cantidad: line.cantidad,
            dec_precio_unitario: (line.unitPriceCents / 100).toFixed(2),
            dec_subtotal: (line.lineTotalCents / 100).toFixed(2)
        })), { transaction });

        for (const line of invoiceLines) {
            await line.product.update({
                int_producto_cantidad: Number(line.product.int_producto_cantidad) - line.cantidad
            }, { transaction });
        }

        await transaction.commit();

        return res.status(201).json({
            status: true,
            message: 'Factura registrada y existencias actualizadas.',
            body: {
                int_factura_id: factura.int_factura_id,
                str_factura_cliente: factura.str_factura_cliente,
                dt_fecha_creacion: factura.dt_fecha_creacion,
                dec_factura_subtotal: total,
                dec_factura_total: total,
                items: invoiceLines.map(line => ({
                    int_producto_id: line.product.int_producto_id,
                    str_producto_codigo: line.product.str_producto_codigo,
                    str_producto_nombre: line.product.str_producto_nombre,
                    int_cantidad: line.cantidad,
                    dec_precio_unitario: (line.unitPriceCents / 100).toFixed(2),
                    dec_subtotal: (line.lineTotalCents / 100).toFixed(2),
                    int_stock_restante: Number(line.product.int_producto_cantidad) - line.cantidad
                }))
            }
        });
    } catch (error) {
        if (transaction && !transaction.finished) {
            await transaction.rollback();
        }

        if (error.status) {
            return res.status(error.status).json({ status: false, message: error.message });
        }
        console.error('Error al registrar la factura:', error);
        return res.status(500).json({ status: false, message: 'No se pudo registrar la factura.' });
    }
};

export default { crearFactura, listarFacturas };
