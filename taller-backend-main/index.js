
import "./db.js";
import "dotenv/config";
import {
  ApolloServer,
  AuthenticationError,
  UserInputError,
  gql,
} from "apollo-server";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import User from "./models/user.js";
import Cita from "./models/cita.js";
import Vehiculo from "./models/vehiculo.js";

const JWT_SECRET = process.env.JWT_SECRET;

const typeDefs = gql`
  enum Role {
    cliente
    mecanico
    administrador
  }

  enum EstadoCita {
    PENDIENTE_DE_ACEPTACION
    ACEPTADA_ESPERANDO_REALIZACION
    CANCELADA
    COMPLETADA
  }

  type Vehiculo {
    id: ID!
    marca: String!
    modelo: String!
    ano: Int!
    placa: String!
  }

  type Cita {
    id: ID!
    fecha: String!
    horaInicio: String!
    horaFin: String!
    descripcion: String!
    vehiculo: Vehiculo!
    cliente: Cliente!
    mecanico: Mecanico
    estado: EstadoCita!
  }

  interface User {
    id: ID!
    nombre: String!
    rol: Role!
    telefono: String
  }

  type Cliente implements User {
    id: ID!
    nombre: String!
    rol: Role!
    telefono: String
    vehiculos: [Vehiculo!]
    citas: [Cita!]
  }

  type Mecanico implements User {
    id: ID!
    nombre: String!
    rol: Role!
    telefono: String
    citasFuturas: [Cita!]
  }

  type Administrador implements User {
    id: ID!
    nombre: String!
    rol: Role!
    telefono: String
    citasPendientes: [Cita!]
  }

  type Query {
    allUsers: [User!]
  me: User
  citasAceptadas(fechaInicio: String!, fechaFin: String!): [Cita!]
  mecanicos: [Mecanico!]
  }

  type Mutation {
    createUser(
      nombre: String!
      rol: Role!
      telefono: String
      password: String!
    ): User
    login(nombre: String!, password: String!): Token
    addVehiculo(
      marca: String!
      modelo: String!
      ano: Int!
      placa: String!
    ): Vehiculo
    solicitarCita(
      fecha: String!
      horaInicio: String!
      horaFin: String!
      descripcion: String!
      vehiculoId: ID!
    ): Cita
    aceptarCita(citaId: ID!, mecanicoNombre: String!): Cita
    aceptarCitaPorId(citaId: ID!, mecanicoId: ID!): Cita
    cancelarCita(citaId: ID!): Cita
    completarCita(citaId: ID!): Cita
    modificarCita(
      citaId: ID!
      fecha: String!
      horaInicio: String!
      horaFin: String!
      mecanicoId: ID!
    ): Cita
  }

  type Token {
    value: String!
  }
`;

const resolvers = {
  Cita: {
    vehiculo: async (root) => {
      if (!root.vehiculo) return null;
      // Si ya está poblado, retorna directo
      if (typeof root.vehiculo === "object" && root.vehiculo.marca) return root.vehiculo;
      return await Vehiculo.findById(root.vehiculo);
    },
    mecanico: async (root) => {
      if (!root.mecanico) return null;
      // Si ya está poblado, retorna directo
      if (typeof root.mecanico === "object" && root.mecanico.nombre) return root.mecanico;
      return await User.findById(root.mecanico);
    },
    cliente: async (root) => {
      if (!root.cliente) return null;
      if (typeof root.cliente === "object" && root.cliente.nombre) return root.cliente;
      return await User.findById(root.cliente);
    },
  },
  Mutation: {
    
    modificarCita: async (root, args, { currentUser }) => {
      console.log("modificarCita args:", args);
      if (!currentUser || currentUser.rol !== "administrador") {
        console.log("No autorizado");
        throw new AuthenticationError("No autorizado");
      }
      const { citaId, fecha, horaInicio, horaFin, mecanicoId } = args;
      const cita = await Cita.findById(citaId);
      console.log("Cita encontrada:", cita);
      if (!cita) {
        console.log("Cita no encontrada");
        throw new UserInputError("Cita no encontrada");
      }
      if (cita.estado !== "ACEPTADA_ESPERANDO_REALIZACION") {
        console.log("Estado de cita no permitido:", cita.estado);
        throw new UserInputError("Solo se pueden modificar citas aceptadas");
      }
      // Validar horario
      const horaInicioCita = parseInt(horaInicio.split(":")[0]);
      const horaFinCita = parseInt(horaFin.split(":")[0]);
      if (
        horaInicioCita < 9 ||
        horaFinCita > 18 ||
        horaInicioCita >= horaFinCita
      ) {
        console.log("Horario inválido:", horaInicio, horaFin);
        throw new UserInputError(
          "Las citas deben ser programadas entre las 9:00 am y las 6:00 pm."
        );
      }
      // Validar mecánico
      const mecanico = await User.findOne({ _id: mecanicoId, rol: "mecanico" });
      console.log("Mecánico encontrado:", mecanico);
      if (!mecanico) {
        console.log("Mecánico no encontrado");
        throw new UserInputError("Mecánico no encontrado");
      }
      // Validar solapamiento con otras citas del mecánico
      const citasDelMecanico = await Cita.find({
        mecanico: mecanico._id,
        fecha,
        estado: "ACEPTADA_ESPERANDO_REALIZACION",
        _id: { $ne: citaId },
      });
      console.log("Citas del mecánico ese día:", citasDelMecanico);
      const citaSolapada = citasDelMecanico.find((c) => {
        const inicioExistente = parseInt(c.horaInicio.split(":")[0]);
        const finExistente = parseInt(c.horaFin.split(":")[0]);
        return (
          (horaInicioCita >= inicioExistente && horaInicioCita < finExistente) ||
          (horaFinCita > inicioExistente && horaFinCita <= finExistente) ||
          (horaInicioCita <= inicioExistente && horaFinCita >= finExistente)
        );
      });
      if (citaSolapada) {
        console.log("Cita solapada:", citaSolapada);
        throw new UserInputError(
          "El mecánico ya tiene una cita que se solapa con este horario."
        );
      }
      cita.fecha = fecha;
      cita.horaInicio = horaInicio;
      cita.horaFin = horaFin;
      cita.mecanico = mecanico._id;
      await cita.save();
      await cita.populate(["vehiculo", "cliente", "mecanico"]);
      console.log("Cita modificada y guardada:", cita);
      return cita;
    },
  },
  User: {
    __resolveType(user, context, info) {
      if (user.rol === "cliente") {
        return "Cliente";
      console.log("modificarCita - cita modificada y guardada:", cita);
      }
      if (user.rol === "mecanico") {
        return "Mecanico";
      }
      if (user.rol === "administrador") {
        return "Administrador";
      }
      return null;
    },
  },
  Cliente: {
    citas: async (root, args, context) => {
      // Solo el propio cliente o un administrador puede ver las citas completas
      const currentUser = context.currentUser;
      if (!currentUser || (currentUser.rol !== "administrador" && currentUser.id !== root.id)) {
        throw new AuthenticationError("No autorizado para ver citas de este cliente");
      }
      return await Cita.find({ cliente: root.id })
        .populate("vehiculo")
        .populate("mecanico")
        .populate("cliente")
        .exec();
    },
    vehiculos: (root) => root.vehiculos,
  },
  Administrador: {
    citasPendientes: async (root, args, context) => {
      const currentUser = context.currentUser;
      if (!currentUser || currentUser.rol !== "administrador") {
        throw new AuthenticationError("No autorizado para ver citas pendientes");
      }
      return await Cita.find({ estado: "PENDIENTE_DE_ACEPTACION" })
        .populate(["vehiculo", "cliente", "mecanico"])
        .exec();
    },
  },
  Mecanico: {
    citasFuturas: async (root, args, context) => {
      const currentUser = context.currentUser;
      if (!currentUser || (currentUser.rol !== "mecanico" && currentUser.rol !== "administrador" && currentUser.id !== root.id)) {
        throw new AuthenticationError("No autorizado para ver citas de este mecánico");
      }
      return await Cita.find({
        mecanico: root.id,
        estado: "ACEPTADA_ESPERANDO_REALIZACION",
      })
        .populate(["vehiculo", "cliente", "mecanico"])
        .exec();
    },
  },
  Query: {
    allUsers: () =>
      User.find({})
        .populate({
          path: "citas",
          populate: { path: "vehiculo cliente mecanico" },
        })
        .populate("vehiculos")
        .exec(),
    me: async (root, args, { currentUser }) => {
      if (!currentUser) {
        throw new AuthenticationError("not authenticated");
      }
      // Fresh snapshot; conditionally populate for cliente using query-level populate
      let query = User.findById(currentUser.id).select(
        "nombre rol telefono vehiculos citas"
      );
      if (currentUser.rol === "cliente") {
        query = query
          .populate("vehiculos")
          .populate({
            path: "citas",
            populate: [
              { path: "vehiculo" },
              { path: "mecanico" },
              { path: "cliente" },
            ],
          });
      }
      const me = await query.exec();
      return me;
    },
    citasAceptadas: async (root, { fechaInicio, fechaFin }, { currentUser }) => {
      if (!currentUser || currentUser.rol !== "administrador") {
        throw new AuthenticationError("No autorizado");
      }
      // Fecha en formato YYYY-MM-DD permite comparación lexicográfica
      const citas = await Cita.find({
        estado: "ACEPTADA_ESPERANDO_REALIZACION",
        fecha: { $gte: fechaInicio, $lte: fechaFin },
      })
        .populate(["vehiculo", "cliente", "mecanico"])
        .exec();
      return citas;
    },
    mecanicos: async (root, args, { currentUser }) => {
      if (!currentUser || currentUser.rol !== "administrador") {
        throw new AuthenticationError("No autorizado");
      }
      return User.find({ rol: "mecanico" }).select("nombre rol telefono").exec();
    },
  },
  Mutation: {
    createUser: async (root, args) => {
      const { nombre, rol, telefono, password } = args;
      const saltRounds = 10;
      const passwordHash = await bcrypt.hash(password, saltRounds);
      const user = new User({ nombre, rol, telefono, passwordHash });

      return user.save().catch((error) => {
        throw new UserInputError(error.message, {
          invalidArgs: args,
        });
      });
    },
    login: async (root, args) => {
      const { nombre, password } = args;
      const user = await User.findOne({ nombre });
      const passwordCorrect =
        user === null
          ? false
          : await bcrypt.compare(password, user.passwordHash);

      if (!(user && passwordCorrect)) {
        throw new UserInputError("Nombre de usuario o contraseña incorrectos");
      }

      const userForToken = {
        nombre: user.nombre,
        id: user._id,
      };

      return { value: jwt.sign(userForToken, JWT_SECRET) };
    },
    addVehiculo: async (root, args, { currentUser }) => {
      if (!currentUser || currentUser.rol !== "cliente") {
        throw new AuthenticationError("No autorizado");
      }
      const vehiculo = new Vehiculo({ ...args, propietario: currentUser._id });
      try {
        await vehiculo.save();
        // Atomic update to avoid relying on possibly unselected fields
        await User.findByIdAndUpdate(currentUser._id, {
          $push: { vehiculos: vehiculo._id },
        });
      } catch (error) {
        throw new UserInputError(error.message, {
          invalidArgs: args,
        });
      }
      return vehiculo;
    },
    solicitarCita: async (root, args, { currentUser }) => {
      if (!currentUser || currentUser.rol !== "cliente") {
        throw new AuthenticationError("No autorizado");
      }

      const { fecha, horaInicio, horaFin, vehiculoId } = args;

      const horaInicioCita = parseInt(horaInicio.split(":")[0]);
      const horaFinCita = parseInt(horaFin.split(":")[0]);

      if (
        horaInicioCita < 9 ||
        horaFinCita > 18 ||
        horaInicioCita >= horaFinCita
      ) {
        throw new UserInputError(
          "Las citas deben ser programadas entre las 9:00 am y las 6:00 pm."
        );
      }

      const vehiculo = await Vehiculo.findById(vehiculoId);
      if (!vehiculo || vehiculo.propietario.toString() !== currentUser.id) {
        throw new UserInputError("Vehículo no encontrado o no te pertenece.");
      }

      const citasExistentes = await Cita.find({
        fecha,
        estado: { $ne: "CANCELADA" },
        cliente: currentUser._id,
      });

      const citaSolapada = citasExistentes.find((c) => {
        const inicioExistente = parseInt(c.horaInicio.split(":")[0]);
        const finExistente = parseInt(c.horaFin.split(":")[0]);

        return (
          (horaInicioCita >= inicioExistente &&
            horaInicioCita < finExistente) ||
          (horaFinCita > inicioExistente && horaFinCita <= finExistente) ||
          (horaInicioCita <= inicioExistente && horaFinCita >= finExistente)
        );
      });

      if (citaSolapada) {
        throw new UserInputError(
          "Ya tienes una cita que se solapa con este horario."
        );
      }

      const cita = new Cita({
        ...args,
        cliente: currentUser._id,
        vehiculo: vehiculo._id,
      });

      try {
        await cita.save();
        // Atomic update; don't depend on currentUser.citas selection
        await User.findByIdAndUpdate(currentUser._id, { $push: { citas: cita._id } });

        // Añadir la cita a todos los administradores
        await User.updateMany(
          { rol: "administrador" },
          { $push: { citas: cita._id } }
        );

        await cita.populate(["vehiculo", "cliente", "mecanico"]);
        return cita;
      } catch (error) {
        throw new UserInputError(error.message, { invalidArgs: args });
      }
    },
    aceptarCita: async (root, args, { currentUser }) => {
      if (!currentUser || currentUser.rol !== "administrador") {
        throw new AuthenticationError("No autorizado");
      }

      const { citaId, mecanicoNombre } = args;
      const cita = await Cita.findById(citaId);
      if (!cita) {
        throw new UserInputError("Cita no encontrada");
      }
      if (cita.estado !== "PENDIENTE_DE_ACEPTACION") {
        throw new UserInputError("La cita no está pendiente de aceptación");
      }

      const mecanico = await User.findOne({
        nombre: mecanicoNombre,
        rol: "mecanico",
      });
      if (!mecanico) {
        throw new UserInputError("Mecánico no encontrado");
      }

      const citasDelMecanico = await Cita.find({
        mecanico: mecanico._id,
        fecha: cita.fecha,
        estado: "ACEPTADA_ESPERANDO_REALIZACION",
      });

      const inicioNueva = parseInt(cita.horaInicio.split(":")[0]);
      const finNueva = parseInt(cita.horaFin.split(":")[0]);

      const citaSolapada = citasDelMecanico.find((c) => {
        const inicioExistente = parseInt(c.horaInicio.split(":")[0]);
        const finExistente = parseInt(c.horaFin.split(":")[0]);
        return (
          (inicioNueva >= inicioExistente && inicioNueva < finExistente) ||
          (finNueva > inicioExistente && finNueva <= finExistente)
        );
      });

      if (citaSolapada) {
        throw new UserInputError(
          "El mecánico ya tiene una cita que se solapa con este horario."
        );
      }

      cita.mecanico = mecanico._id;
      cita.estado = "ACEPTADA_ESPERANDO_REALIZACION";

      try {
        await cita.save();
        mecanico.citas = mecanico.citas.concat(cita._id);
        await mecanico.save();
        await cita.populate(["vehiculo", "cliente", "mecanico"]);
        return cita;
      } catch (error) {
        throw new UserInputError(error.message, { invalidArgs: args });
      }
    },
    cancelarCita: async (root, args, { currentUser }) => {
      if (!currentUser || (currentUser.rol !== "cliente" && currentUser.rol !== "administrador")) {
        throw new AuthenticationError("No autorizado");
      }
      const cita = await Cita.findById(args.citaId);
      if (!cita) {
        throw new UserInputError("Cita no encontrada");
      }
      if (
        currentUser.rol === "cliente" &&
        cita.cliente.toString() !== currentUser.id
      ) {
        throw new UserInputError("Cita no te pertenece");
      }
      if (cita.estado === "COMPLETADA") {
        throw new UserInputError("No se puede cancelar una cita completada");
      }
      cita.estado = "CANCELADA";
      await cita.save();
      await cita.populate(["vehiculo", "cliente", "mecanico"]);
      return cita;
    },
    completarCita: async (root, args, { currentUser }) => {
      if (!currentUser || currentUser.rol !== "mecanico") {
        throw new AuthenticationError("No autorizado");
      }
      const cita = await Cita.findById(args.citaId);
      if (!cita || cita.mecanico?.toString() !== currentUser.id) {
        throw new UserInputError("Cita no encontrada o no asignada a ti");
      }
      if (cita.estado === "CANCELADA") {
        throw new UserInputError("No se puede completar una cita cancelada");
      }
      cita.estado = "COMPLETADA";
      await cita.save();
      await cita.populate(["vehiculo", "cliente", "mecanico"]);
      return cita;
    },
    aceptarCitaPorId: async (root, args, { currentUser }) => {
      if (!currentUser || currentUser.rol !== "administrador") {
        throw new AuthenticationError("No autorizado");
      }
      const { citaId, mecanicoId } = args;
      const cita = await Cita.findById(citaId);
      if (!cita) {
        throw new UserInputError("Cita no encontrada");
      }
      if (cita.estado !== "PENDIENTE_DE_ACEPTACION") {
        throw new UserInputError("La cita no está pendiente de aceptación");
      }
      const mecanico = await User.findOne({ _id: mecanicoId, rol: "mecanico" });
      if (!mecanico) {
        throw new UserInputError("Mecánico no encontrado");
      }

      const citasDelMecanico = await Cita.find({
        mecanico: mecanico._id,
        fecha: cita.fecha,
        estado: "ACEPTADA_ESPERANDO_REALIZACION",
      });

      const inicioNueva = parseInt(cita.horaInicio.split(":")[0]);
      const finNueva = parseInt(cita.horaFin.split(":")[0]);

      const citaSolapada = citasDelMecanico.find((c) => {
        const inicioExistente = parseInt(c.horaInicio.split(":")[0]);
        const finExistente = parseInt(c.horaFin.split(":")[0]);
        return (
          (inicioNueva >= inicioExistente && inicioNueva < finExistente) ||
          (finNueva > inicioExistente && finNueva <= finExistente)
        );
      });

      if (citaSolapada) {
        throw new UserInputError(
          "El mecánico ya tiene una cita que se solapa con este horario."
        );
      }

      cita.mecanico = mecanico._id;
      cita.estado = "ACEPTADA_ESPERANDO_REALIZACION";
      try {
        await cita.save();
        mecanico.citas = mecanico.citas.concat(cita._id);
        await mecanico.save();
        await cita.populate(["vehiculo", "cliente", "mecanico"]);
        return cita;
      } catch (error) {
        throw new UserInputError(error.message, { invalidArgs: args });
      }
    },
  },
};

const server = new ApolloServer({
  typeDefs,
  resolvers,
  context: async ({ req }) => {
    const auth = req ? req.headers.authorization : null;
    if (auth && auth.toLowerCase().startsWith("bearer ")) {
      try {
        const decodedToken = jwt.verify(auth.substring(7), JWT_SECRET);
        let currentUser = await User.findById(decodedToken.id).select(
          "nombre rol telefono vehiculos citas"
        );
        if (currentUser?.rol === "cliente") {
          currentUser = await currentUser.populate("vehiculos");
        }
        return { currentUser };
      } catch (e) {
        // Invalid or expired token; proceed unauthenticated
        return {};
      }
    }
    return {};
  },
});

server.listen({ port: 4001 }).then(({ url }) => {
  console.log(`Server ready at ${url}`);
});
