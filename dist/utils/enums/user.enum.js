"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StatusOrder = exports.TokenTypeEnum = exports.RoleEnum = exports.GenderEnum = void 0;
var GenderEnum;
(function (GenderEnum) {
    GenderEnum["MALE"] = "MALE";
    GenderEnum["FEMALE"] = "FEMALE";
})(GenderEnum || (exports.GenderEnum = GenderEnum = {}));
var RoleEnum;
(function (RoleEnum) {
    RoleEnum["USER"] = "USER";
    RoleEnum["ADMIN"] = "ADMIN";
})(RoleEnum || (exports.RoleEnum = RoleEnum = {}));
var TokenTypeEnum;
(function (TokenTypeEnum) {
    TokenTypeEnum["ACCESS"] = "ACCESS";
    TokenTypeEnum["REFRESH"] = "REFRESH";
})(TokenTypeEnum || (exports.TokenTypeEnum = TokenTypeEnum = {}));
var StatusOrder;
(function (StatusOrder) {
    StatusOrder["PENDING"] = "PENDING";
    StatusOrder["ACCEPTED"] = "ACCEPTED";
    StatusOrder["REJECTED"] = "REJECTED";
})(StatusOrder || (exports.StatusOrder = StatusOrder = {}));
