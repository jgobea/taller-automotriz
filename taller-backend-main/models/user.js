import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: true,
    unique: true,
  },
  rol: {
    type: String,
    required: true,
    enum: ["cliente", "mecanico", "administrador"],
  },
  passwordHash: {
    type: String,
    required: true,
  },
  telefono: String,
  vehiculos: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vehiculo",
    },
  ],
  citas: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Cita",
    },
  ],
});

userSchema.set("toJSON", {
  transform: (document, returnedObject) => {
    returnedObject.id = returnedObject._id.toString();
    delete returnedObject._id;
    delete returnedObject.__v;
    // el passwordHash no debe ser revelado
    delete returnedObject.passwordHash;
  },
});

const User = mongoose.model("User", userSchema);

export default User;
