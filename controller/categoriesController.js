import prisma from "../libs/prismaClient.js";
export async function index(req, res) {
  const categories = await prisma.category.findMany({});
  res.json(categories);
}
