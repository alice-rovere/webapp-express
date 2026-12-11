function errorsHandler(err, req, res, next) {
  if (err.status === 401) {
    return res.status(401).json("The request is unauthorized");
  } else if (err.status === 403) {
    return res.status(403).json("The request is forbidden");
  } else {
    return res.status(500).json("Please, try again later");
  }
}

export default errorsHandler;
