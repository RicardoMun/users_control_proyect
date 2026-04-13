export const isEmail = (v) => {
  if (!v) return false;
  return /^\S+@\S+\.\S+$/.test(String(v).trim());
};

export const required = (v) => {
  if (v === null || v === undefined) return false;
  return String(v).trim() !== "";
};

export const minLength = (v, len) => {
  if (v === null || v === undefined) return false;
  return String(v).trim().length >= len;
};

export function validateLogin(values) {
  const errors = {};
  if (!required(values.correo)) errors.correo = "El correo es requerido";
  else if (!isEmail(values.correo)) errors.correo = "Correo inválido";

  if (!required(values.password)) errors.password = "La contraseña es requerida";

  return errors;
}

export function validateRole(values) {
  const errors = {};
  if (!required(values.name)) errors.name = "El nombre es requerido";
  else if (!minLength(values.name, 2)) errors.name = "El nombre es muy corto";
  return errors;
}

export function validateDocumentType(values) {
  const errors = {};
  if (!required(values.name)) errors.name = "El nombre es requerido";
  else {
    // Only allow letters (including Spanish accents and ñ) and spaces
    const alphaRegex = /^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/;
    if (!alphaRegex.test(String(values.name).trim())) {
      errors.name = "El nombre solo puede contener letras y espacios";
    }
  }
  return errors;
}

export function validateUserForm(values, { isEdit = false } = {}) {
  const errors = {};
  if (!required(values.nombres)) errors.nombres = "Nombres requeridos";
  if (!required(values.apellidos)) errors.apellidos = "Apellidos requeridos";
  if (!required(values.tipoDocumento)) errors.tipoDocumento = "Tipo de documento es requerido";
  if (!required(values.numeroDocumento)) errors.numeroDocumento = "Número de documento es requerido";
  if (!required(values.rol)) errors.rol = "Rol es requerido";
  if (!required(values.correo)) errors.correo = "Correo es requerido";
  else if (!isEmail(values.correo)) errors.correo = "Correo inválido";

  // Password required on create, optional on edit
  if (!isEdit) {
    if (!required(values.password)) errors.password = "Contraseña requerida";
    else if (!minLength(values.password, 6)) errors.password = "La contraseña debe tener al menos 6 caracteres";
  } else if (required(values.password) && !minLength(values.password, 6)) {
    errors.password = "La contraseña debe tener al menos 6 caracteres";
  }

  return errors;
}
