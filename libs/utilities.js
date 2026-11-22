export function sendErrors(res, status, message){
    res.status(status).json({error: message});
    return;
}

export function isValidString(value){
    return typeof value === 'string' && value.trim() !== '';
}

export function isValidOptionalString(value) {
    if (value === undefined || value === null) {
        return true;
    }
    return typeof value === 'string' && value.trim() !== '';
}
export function isValidNumber(number){
   return  Number.isInteger(number) && number > 0;
}