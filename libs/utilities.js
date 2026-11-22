export function sendErrors(res, status, message){
    res.status(status).json({error: message});
    return;
}