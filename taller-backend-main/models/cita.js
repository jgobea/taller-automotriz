import mongoose from "mongoose";

const citaSchema = new mongoose.Schema({
  fecha: { type: String, required: true },
  horaInicio: { type: String, required: true },
  horaFin: { type: String, required: true },
  descripcion: { type: String, required: true },
  vehiculo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Vehiculo",
    required: true,
  },
  cliente: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  mecanico: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  estado: {
    type: String,
    required: true,
    enum: [
      "PENDIENTE_DE_ACEPTACION",
      "ACEPTADA_ESPERANDO_REALIZACION",
      "CANCELADA",
      "COMPLETADA",
    ],
    default: "PENDIENTE_DE_ACEPTACION",
  },
});

citaSchema.set("toJSON", {
  transform: (document, returnedObject) => {
    returnedObject.id = returnedObject._id.toString();
    delete returnedObject._id;
    delete returnedObject.__v;
  },
});

export default mongoose.model("Cita", citaSchema);
