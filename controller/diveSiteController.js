import prisma from "../libs/prismaClient.js";
import {
  sendErrors,
  isValidString,
  isValidOptionalString,
  isValidNumber,
} from "../libs/utilities.js";

export async function index(req, res) {
  //conversione di limit in Number solo se diverso da undefined, altrimenti blocca il codice!
  const limit =
    req.query.limit !== undefined ? Number(req.query.limit) : undefined;
  if (limit !== undefined && !isValidNumber(limit)) {
    return sendErrors(res, 400, "Limit not valid");
  }
  const offset =
    req.query.offset !== undefined ? Number(req.query.offset) : undefined;
  if (offset !== undefined && !isValidNumber(offset)) {
    return sendErrors(res, 400, "Offset not valid");
  }

  const diveSites = await prisma.diveSite.findMany({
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
    take: limit ? limit : undefined, //avendo validato prima, non serve più il controllo ---> limit ? Number(limit) : undefined
    skip: offset ? offset : undefined, //avendo validato prima, non serve più il controllo ---> offset ? Number(offset) : undefined
  });
  res.json(diveSites);
}

export async function show(req, res) {
  const id = Number(req.params.id);
  if (!isValidNumber(id)) {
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
    mapUrl,
    marineLife,
    categoryId,
    certificationLevelId,
  } = req.body;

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
    !isValidOptionalString(mapUrl) ||
    !isValidOptionalString(marineLife)
  ) {
    return sendErrors(
      res,
      400,
      "Description, mapUrl and marineLife must be valid strings if provided",
    );
  }
  if (
    !isValidNumber(categoryId) ||
    !isValidNumber(certificationLevelId) ||
    !isValidNumber(maxDepth) ||
    maxDepth > 127
  ) {
    return sendErrors(
      res,
      400,
      "Category, certificationLevel and maxDepth must be positive integers, and maxDepth must be up to 127 mt",
    );
  }
  if (isNightDive !== undefined && typeof isNightDive !== "boolean") {
    return sendErrors(
      res,
      400,
      "IsNightDive must be defined with boolean type",
    );
  }

  // controllo nel db FK e unique
  const validCategId = await prisma.category.findUnique({
    where: {
      id: categoryId,
    },
  });
  const validCertLevelId = await prisma.certificationLevel.findUnique({
    where: {
      id: certificationLevelId,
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
      maxDepth,
      description,
      isNightDive,
      mapUrl,
      marineLife,
      categoryId,
      certificationLevelId,
    },
  });

  res.status(201).json(newDiveSite); // 201 Created
}

export async function update(req, res) {
  const id = Number(req.params.id);
  if (!isValidNumber(id)) {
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
    mapUrl,
    marineLife,
    categoryId,
    certificationLevelId,
  } = req.body;

  if (
    name === undefined &&
    location === undefined &&
    maxDepth === undefined &&
    description === undefined &&
    isNightDive === undefined &&
    mapUrl === undefined &&
    marineLife === undefined &&
    categoryId === undefined &&
    certificationLevelId === undefined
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
  if (maxDepth !== undefined && (!isValidNumber(maxDepth) || maxDepth > 127)) {
    return sendErrors(
      res,
      400,
      "maxDepth must be a positive integer up to 127",
    );
  }
  if (
    (categoryId !== undefined && !isValidNumber(categoryId)) ||
    (certificationLevelId !== undefined && !isValidNumber(certificationLevelId))
  ) {
    return sendErrors(
      res,
      400,
      "Category and certificationLevel must be positive integers",
    );
  }
  if (categoryId !== undefined) {
    const validCategId = await prisma.category.findUnique({
      where: { id: categoryId },
    });
    if (!validCategId) {
      return sendErrors(res, 404, "Category not found");
    }
  }

  if (certificationLevelId !== undefined) {
    const validCertLevelId = await prisma.certificationLevel.findUnique({
      where: { id: certificationLevelId },
    });
    if (!validCertLevelId) {
      return sendErrors(res, 404, "Certification Level not found");
    }
  }

  if (isNightDive !== undefined && typeof isNightDive !== "boolean") {
    return sendErrors(
      res,
      400,
      "IsNightDive must be defined with boolean type",
    );
  }

  const updatedDiveSite = await prisma.diveSite.update({
    where: {
      id,
    },
    data: {
      name,
      location,
      maxDepth,
      description,
      isNightDive,
      mapUrl,
      marineLife,
      categoryId,
      certificationLevelId,
    },
  });

  res.status(200).json(updatedDiveSite);
}

export async function destroy(req, res) {
  const id = Number(req.params.id);
  if (!isValidNumber(id)) {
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
  res.sendStatus(204);
}
