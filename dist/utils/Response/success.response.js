"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createSuccessResponse = exports.successResponse = void 0;
const successResponse = ({ res, status = 200, message = "done", data = undefined, }) => {
    return res.status(status).json({ message, data });
};
exports.successResponse = successResponse;
const createSuccessResponse = ({ res, status = 201, message = "done", data = undefined, }) => {
    return res.status(status).json({ message, data });
};
exports.createSuccessResponse = createSuccessResponse;
