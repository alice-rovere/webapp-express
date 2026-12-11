import express from "express";
import {
  destroy,
  index,
  show,
  store,
  update,
} from "../controller/diveSiteController.js";
import upload from "../middlewares/upload.js";
import { checkJwt, isOwner } from "../middlewares/auth.js";

const router = express.Router();

router.get("/", index);
router.get("/:id", show);
router.post("/", checkJwt, isOwner, upload.single("mapUrl"), store);
router.patch("/:id", checkJwt, isOwner, upload.single("mapUrl"), update);
router.delete("/:id", checkJwt, isOwner, destroy);

export default router;
