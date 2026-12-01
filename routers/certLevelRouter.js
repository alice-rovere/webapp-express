import express from "express";
import { index } from "../controller/certLevelController.js";

const router = express.Router();

router.get("/", index);

export default router;
