import prisma from "../libs/prismaClient.js";
import {sendErrors, isValidString, isValidOptionalString, isValidNumber} from "../libs/utilities.js"


export async function index(req,res){
    const limit = req.query.limit;
    const diveSites = await prisma.diveSite.findMany({
        select : {
            id: true,
            name: true,
            location:true,
            mapUrl : true
        },
        take :
            limit ? Number(limit) : undefined,
    });
    res.json(diveSites);
}

export async function show(req,res){
    const id = Number(req.params.id);
    if (!Number.isInteger(id)){
        return sendErrors(res, 400, "Dive Site Id not valid")
    }
    const diveSite = await prisma.diveSite.findUnique({
        where: {
            id
        },
        include: {
            category: true,
            certificationLevel:true
        },
        omit : {
            categoryId: true,
            certificationLevelId:true,
        }
    })
    if (!diveSite){
        return sendErrors(res, 404, "DiveSite not found")
    }
    res.status(200).json(diveSite); 
}

export async function store(req,res){
    const {name, location, maxDepth, description, isNightDive, mapUrl, marineLife, categoryId, certificationLevelId} = req.body;

    //vaidazione tipi e vincoli dati in ingresso
    if (!isValidString(name) || !isValidString(location) ){
        return sendErrors(res, 400, "Name and location are required and must be valid strings")
    }
    if (!isValidOptionalString(description) ||!isValidOptionalString(mapUrl) ||!isValidOptionalString(marineLife)){
        return sendErrors(res, 400, "Description, mapUrl and marineLife must be valid strings if provided")
    }
    if (!isValidNumber(categoryId) || !isValidNumber(certificationLevelId) || !isValidNumber(maxDepth)){
        return sendErrors(res, 400, "Category, certificationLevel and maxDepth must be positive integers")
    }
    if (isNightDive !== undefined &&  typeof isNightDive !== 'boolean' ){
        return sendErrors(res, 400, "IsNightDive must be defined with boolean type")
    }

    // controllo nel db FK e unique
    const validCategId = await prisma.category.findUnique({
        where: {
            id: categoryId
        }
    })
    const validCertLevelId = await prisma.certificationLevel.findUnique({
        where:{
            id: certificationLevelId
        }
    })
    const existingDiveSite = await prisma.diveSite.findUnique({
        where : {
            name
        }
    })
    if (existingDiveSite){
        return sendErrors(res, 409, "Name must be unique") // 409 errore di unicità - Conflict
    }
    if (!validCategId || !validCertLevelId){
        return sendErrors(res, 404, "Category or Certification Level not found")
    }
  
    const newDiveSite = await prisma.diveSite.create({
        data : {
            name,
            location,
            maxDepth,
            description,
            isNightDive,
            mapUrl,
            marineLife,
            categoryId,
            certificationLevelId
        }
    })

    res.status(201).json(newDiveSite) // 201 Created
}

export function update(req,res){
    const id = Number(req.params.id);
    const body = req.body;
    console.log(body);
    res.send('DiveSite con id ' + id + ' modificato.')
}

export async function destroy(req,res){
    const id = Number(req.params.id);
    if (!Number.isInteger(id)){
        return sendErrors(res, 400, "Dive Site Id not valid")
    }
    const validId = await prisma.diveSite.findUnique({
        where:{
            id
        }
    })
    if(!validId){
        return sendErrors(res, 404, "Dive Site Id not found")
    }
    await prisma.diveSite.delete({
        where: {
            id
        }
    })
    res.sendStatus(204);
}
