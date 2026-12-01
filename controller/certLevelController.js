import prisma from "../libs/prismaClient.js";
export async function index(req, res) {
  const certLevels = await prisma.certificationLevel.findMany({});
  res.json(certLevels);
}
