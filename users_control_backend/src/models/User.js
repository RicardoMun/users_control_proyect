import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        password: {
            type: String,
            required: true
        },
        nombres: {
            type: String,
            required: true
        },
        apellidos: {
            type: String,
            required: true
        },
        tipoDocumento: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "DocumentType",
            required: true
        },
        numeroDocumento: {
            type: String,
            required: true,
            unique: true
        },
        genero: {
            type: String,
            enum: ["Masculino", "Femenino", "Otro"],
            default: "Otro"
        },
        correo: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },
        telefono: {
            type: String
        },
        status: {
            type: Boolean,
            default: true,
        },
        rol: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Role",
            required: true,
        },
        fechaNacimiento: { type: Date },
        foto: { type: String },
        createdAt: {
            type: Date,
            default: Date.now,
        },
        updatedAt: Date,
    },

);

export default mongoose.model("User", userSchema);
