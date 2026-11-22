import prisma from "../libs/prismaClient.js";
import {sendErrors} from "../libs/utilities.js"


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
    // console.log(diveSites)
    res.json(diveSites);
}

export async function show(req,res){
    const id = Number(req.params.id);
    if (!Number.isInteger(id)){
        return sendErrors(res, 400, "Id not valid")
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
    res.status(201).json(diveSite);
}

export function store(req,res){
    const body = req.body;
    console.log(body);
    res.send('DiveSite creato.')
}

export function update(req,res){
    const id = Number(req.params.id);
    const body = req.body;
    console.log(body);
    res.send('DiveSite con id ' + id + ' modificato.')
}

export function destroy(req,res){
    const id = Number(req.params.id);
    res.send('DiveSite con id ' + id + ' eliminato.')
}
