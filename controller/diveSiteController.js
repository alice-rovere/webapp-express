import prisma from "../libs/prismaClient.js";
import {
  sendErrors,
  isValidString,
  isValidOptionalString,
  isValidNonNegativeInteger,
  isValidPositiveInteger,
  isValidBoolean,
} from "../libs/utilities.js";
import fs from "fs/promises";
import path from "path";

export async function index(req, res) {
  //conversione di limit in Number solo se diverso da undefined, altrimenti blocca il codice!
  if (req.query.limit !== undefined && !isValidString(req.query.limit)) {
    return sendErrors(res, 400, "Limit not valid");
  }

  const limit =
    req.query.limit !== undefined ? Number(req.query.limit) : undefined;

  if (limit !== undefined && !isValidNonNegativeInteger(limit)) {
    return sendErrors(res, 400, "Limit not valid");
  }

  if (req.query.offset !== undefined && !isValidString(req.query.offset)) {
    return sendErrors(res, 400, "Offset not valid");
  }
  const offset =
    req.query.offset !== undefined ? Number(req.query.offset) : undefined;
  if (offset !== undefined && !isValidNonNegativeInteger(offset)) {
    return sendErrors(res, 400, "Offset not valid");
  }
  // filtro opzionale per categoria: se manca, where resta vuoto e Prisma non filtra
  const where = {};
  if (req.query.categoryId !== undefined) {
    const categoryId = Number(req.query.categoryId);
    if (!isValidPositiveInteger(categoryId)) {
      return sendErrors(res, 400, "Category not valid");
    }
    where.categoryId = categoryId;
  }

  const diveSites = await prisma.diveSite.findMany({
    where,
    select: {
      id: true,
      name: true,
      location: true,
      category: {
        select: {
          id: true,
          name: true,
          iconUrl: true,
        },
      },
      certificationLevel: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    take: limit, //avendo validato prima, non serve più il controllo ---> limit ? Number(limit) : undefined
    skip: offset, //avendo validato prima, non serve più il controllo ---> offset ? Number(offset) : undefined
  });
  // totale dei dive site che rispettano i filtri, per la paginazione
  const total = await prisma.diveSite.count({ where });

  res.json({ diveSites, total });
}

export async function show(req, res) {
  const id = Number(req.params.id);
  if (!isValidPositiveInteger(id)) {
    return sendErrors(res, 400, "Dive Site Id not valid");
  }
  const diveSite = await prisma.diveSite.findUnique({
    where: {
      id,
    },
    include: {
      category: true,
      certificationLevel: true,
    },
    omit: {
      categoryId: true,
      certificationLevelId: true,
    },
  });
  if (!diveSite) {
    return sendErrors(res, 404, "DiveSite not found");
  }
  res.status(200).json(diveSite);
}

export async function store(req, res) {
  if (!req.body) {
    return sendErrors(res, 400, "Request body is missing");
  }

  const {
    name,
    location,
    maxDepth,
    description,
    isNightDive,
    marineLife,
    categoryId,
    certificationLevelId,
  } = req.body;

  const mapUrl = req.file ? `uploads/${req.file.filename}` : null;

  //vaidazione tipi e vincoli dati in ingresso
  if (!isValidString(name) || !isValidString(location)) {
    return sendErrors(
      res,
      400,
      "Name and location are required and must be valid strings",
    );
  }
  if (
    !isValidOptionalString(description) ||
    !isValidOptionalString(marineLife)
  ) {
    return sendErrors(
      res,
      400,
      "Description and marineLife must be valid strings if provided",
    );
  }
  // controllo se i campi obbligatori sono presenti
  if (!categoryId || !certificationLevelId || !maxDepth) {
    return sendErrors(
      res,
      400,
      "Category, certificationLevel and maxDepth are required",
    );
  }
  //conversione da text a number prima della validazione
  const categoryIdNum = Number(categoryId);
  const certificationLevelIdNum = Number(certificationLevelId);
  const maxDepthNum = Number(maxDepth);
  //validazione numerica dei campi obbligatori
  if (
    !isValidPositiveInteger(categoryIdNum) ||
    !isValidPositiveInteger(certificationLevelIdNum) ||
    !isValidPositiveInteger(maxDepthNum) ||
    maxDepthNum > 127
  ) {
    return sendErrors(
      res,
      400,
      "Category, certificationLevel and maxDepth must be positive integers, and maxDepth must be up to 127 mt",
    );
  }

  if (isNightDive !== undefined && !isValidBoolean(isNightDive)) {
    return sendErrors(res, 400, "IsNightDive must be true or false");
  }

  const isNightDiveValue =
    isNightDive === undefined
      ? undefined
      : isNightDive === true || isNightDive === "true";

  // controllo nel db FK e unique
  const validCategId = await prisma.category.findUnique({
    where: {
      id: categoryIdNum,
    },
  });
  const validCertLevelId = await prisma.certificationLevel.findUnique({
    where: {
      id: certificationLevelIdNum,
    },
  });
  const existingDiveSite = await prisma.diveSite.findUnique({
    where: {
      name,
    },
  });
  if (existingDiveSite) {
    return sendErrors(res, 409, "Name must be unique"); // 409 errore di unicità - Conflict
  }
  if (!validCategId || !validCertLevelId) {
    return sendErrors(res, 404, "Category or Certification Level not found");
  }

  const newDiveSite = await prisma.diveSite.create({
    data: {
      name,
      location,
      maxDepth: maxDepthNum,
      description,
      isNightDive: isNightDiveValue,
      mapUrl,
      marineLife,
      categoryId: categoryIdNum,
      certificationLevelId: certificationLevelIdNum,
    },
  });

  res.status(201).json(newDiveSite); // 201 Created
}

export async function update(req, res) {
  const id = Number(req.params.id);
  if (!isValidPositiveInteger(id)) {
    return sendErrors(res, 400, "Dive Site Id not valid");
  }
  if (!req.body) {
    return sendErrors(res, 400, "Request body is missing");
  }
  const validId = await prisma.diveSite.findUnique({
    where: {
      id,
    },
  });
  if (!validId) {
    return sendErrors(res, 404, "Dive Site Id not found");
  }

  const {
    name,
    location,
    maxDepth,
    description,
    isNightDive,
    marineLife,
    categoryId,
    certificationLevelId,
  } = req.body;

  const categoryIdNum =
    categoryId === undefined ? undefined : Number(categoryId);
  const certificationLevelIdNum =
    certificationLevelId === undefined
      ? undefined
      : Number(certificationLevelId);
  const maxDepthNum = maxDepth === undefined ? undefined : Number(maxDepth);

  const mapUrl = req.file ? `uploads/${req.file.filename}` : undefined;

  if (
    name === undefined &&
    location === undefined &&
    maxDepth === undefined &&
    description === undefined &&
    isNightDive === undefined &&
    marineLife === undefined &&
    categoryId === undefined &&
    certificationLevelId === undefined &&
    mapUrl === undefined
  ) {
    return sendErrors(res, 400, "Provide at least one field to update");
  }

  if (name !== undefined && !isValidString(name)) {
    return sendErrors(res, 400, "Name must be a valid non-empty string");
  }
  if (name !== undefined) {
    const existingByName = await prisma.diveSite.findUnique({
      where: { name },
    });
    if (existingByName && existingByName.id !== id) {
      return sendErrors(res, 409, "Name must be unique");
    }
  }

  if (location !== undefined && !isValidString(location)) {
    return sendErrors(res, 400, "Location must be a valid non-empty string");
  }
  if (
    !isValidOptionalString(description) ||
    !isValidOptionalString(mapUrl) ||
    !isValidOptionalString(marineLife)
  ) {
    return sendErrors(
      res,
      400,
      "Description, mapUrl and marineLife must be valid strings if provided",
    );
  }
  if (categoryIdNum !== undefined) {
    if (!isValidPositiveInteger(categoryIdNum)) {
      return sendErrors(res, 400, "Category Id must be a positive integer");
    }
  }
  if (certificationLevelIdNum !== undefined) {
    if (!isValidPositiveInteger(certificationLevelIdNum)) {
      return sendErrors(
        res,
        400,
        "Certification Level Id must be a positive integer",
      );
    }
  }
  if (maxDepthNum !== undefined) {
    if (!isValidPositiveInteger(maxDepthNum) || maxDepthNum > 127) {
      return sendErrors(
        res,
        400,
        "maxDepth must be a positive integer up to 127",
      );
    }
  }
  if (categoryIdNum !== undefined) {
    const validCategId = await prisma.category.findUnique({
      where: { id: categoryIdNum },
    });
    if (!validCategId) {
      return sendErrors(res, 404, "Category not found");
    }
  }

  if (certificationLevelIdNum !== undefined) {
    const validCertLevelId = await prisma.certificationLevel.findUnique({
      where: { id: certificationLevelIdNum },
    });
    if (!validCertLevelId) {
      return sendErrors(res, 404, "Certification Level not found");
    }
  }

  if (isNightDive !== undefined && !isValidBoolean(isNightDive)) {
    return sendErrors(res, 400, "IsNightDive must be true or false");
  }

  const isNightDiveValue =
    isNightDive === undefined
      ? undefined
      : isNightDive === true || isNightDive === "true";

  const updatedDiveSite = await prisma.diveSite.update({
    where: {
      id,
    },
    data: {
      name,
      location,
      maxDepth: maxDepthNum,
      description,
      isNightDive: isNightDiveValue,
      mapUrl,
      marineLife,
      categoryId: categoryIdNum,
      certificationLevelId: certificationLevelIdNum,
    },
  });

  if (
    mapUrl &&
    validId.mapUrl?.startsWith("uploads/") &&
    mapUrl !== validId.mapUrl
  ) {
    await fs.unlink(path.join(process.cwd(), "public", validId.mapUrl));
  }

  res.status(200).json(updatedDiveSite);
}

export async function destroy(req, res) {
  const id = Number(req.params.id);
  if (!isValidPositiveInteger(id)) {
    return sendErrors(res, 400, "Dive Site Id not valid");
  }
  const validId = await prisma.diveSite.findUnique({
    where: {
      id,
    },
  });
  if (!validId) {
    return sendErrors(res, 404, "Dive Site Id not found");
  }
  await prisma.diveSite.delete({
    where: {
      id,
    },
  });
  //se url dell'immagine esiste, eliminarla dal filesystem
  if (validId.mapUrl?.startsWith("uploads/")) {
    await fs.unlink(path.join(process.cwd(), "public", validId.mapUrl));
  }
  res.sendStatus(204);
}
