import { DataTypes } from "sequelize";
import { sequelize } from "../database/database.js";

export const Facturas = sequelize.define(
    'facturas',
    {
        int_factura_id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        str_factura_cliente: {
            type: DataTypes.STRING(200),
            allowNull: false
        },
        dec_factura_subtotal: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: false
        },
        dec_factura_total: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: false
        },
        dt_fecha_creacion: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: sequelize.literal('CURRENT_TIMESTAMP')
        }
    },
    {
        schema: 'inventario',
        tableName: 'facturas',
        timestamps: false
    }
);
