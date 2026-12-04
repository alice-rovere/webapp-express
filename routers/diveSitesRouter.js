import express from "express";
import {
  destroy,
  index,
  show,
  store,
  update,
} from "../controller/diveSiteController.js";
import upload from "../middlewares/upload.js";

const router = express.Router();

router.get("/", index);
router.get("/:id", show);
router.post("/", upload.single("mapUrl"), store);
router.patch("/:id", upload.single("mapUrl"), update);
router.delete("/:id", destroy);

export default router;
