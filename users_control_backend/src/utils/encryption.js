import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const keyDir = path.join(__dirname, "../../keys");
const publicKeyPath = path.join(keyDir, "public.pem");
const privateKeyPath = path.join(keyDir, "private.pem");

// Crear carpeta si no existe
if (!fs.existsSync(keyDir)) {
  fs.mkdirSync(keyDir, { recursive: true });
}

let publicKey, privateKey;

// Cargar claves existentes o generar (generar ya en PEM)
if (fs.existsSync(publicKeyPath) && fs.existsSync(privateKeyPath)) {
  publicKey = fs.readFileSync(publicKeyPath, "utf8");
  privateKey = fs.readFileSync(privateKeyPath, "utf8");
  console.log("Claves RSA cargadas desde archivos");
} else {
  console.log("Generando nuevas claves RSA...");
  const { publicKey: pubPem, privateKey: privPem } = crypto.generateKeyPairSync("rsa", {
    modulusLength: 2048,
    publicKeyEncoding: { type: "spki", format: "pem" },
    privateKeyEncoding: { type: "pkcs8", format: "pem" },
  });

  publicKey = pubPem;
  privateKey = privPem;

  fs.writeFileSync(publicKeyPath, publicKey);
  fs.writeFileSync(privateKeyPath, privateKey);
  console.log("Claves RSA guardadas en archivos");
}

export function encryptPassword(password) {
  return crypto
    .publicEncrypt(
      {
        key: publicKey,
        padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
        oaepHash: "sha256",
      },
      Buffer.from(password, "utf8")
    )
    .toString("base64");
}

export function decryptPassword(encrypted) {
  return crypto
    .privateDecrypt(
      {
        key: privateKey,
        padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
        oaepHash: "sha256",
      },
      Buffer.from(encrypted, "base64")
    )
    .toString("utf8");
}