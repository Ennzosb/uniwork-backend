const parsePagination = (query, maxLimit = 100) => {
    let page = parseInt(query.page) || 1;
    let limit = parseInt(query.limit) || 10;
  
    if (page < 1) page = 1;
    if (limit < 1) limit = 10;
    if (limit > maxLimit) limit = maxLimit;
  
    const offset = (page - 1) * limit;
  
    return { page, limit, offset };
  };
  
  module.exports = parsePagination;