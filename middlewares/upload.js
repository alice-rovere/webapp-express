import multer from "multer";

//setup storage (con destination= cartella dove verranno salvati i file , filename = nome unico per evitare conflitti) per la definizione del comportamento di multer
const storage = multer.diskStorage({
  destination: "./public/uploads",
  filename: function (req, file, cb) {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  },
});

//setup upload = oggetto multer (con storage configurato) per catturare i file caricati dagli utenti
const upload = multer({ storage: storage });

export default upload;
