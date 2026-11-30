import { DataTypes } from "sequelize";
import { sequelize } from "../database/database.js";
import { Facturas } from "./facturas.js";
import { Productos } from "./productos.js";

export const FacturaDetalle = sequelize.define(
    'factura_detalle',
    {
        int_factura_detalle_id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        int_factura_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: Facturas,
                key: 'int_factura_id'
            }
        },
        int_producto_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: Productos,
                key: 'int_producto_id'
            }
        },
        str_producto_codigo: {
            type: DataTypes.STRING,
            allowNull: false
        },
        str_producto_nombre: {
            type: DataTypes.STRING,
            allowNull: false
        },
        int_cantidad: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        dec_precio_unitario: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: false
        },
        dec_subtotal: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: false
        }
    },
    {
        schema: 'inventario',
        tableName: 'factura_detalle',
        timestamps: false
    }
);
