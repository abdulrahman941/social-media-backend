"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StatusOrder = exports.TokenTypeEnum = exports.providersEnum = exports.RoleEnum = exports.GenderEnum = void 0;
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
var providersEnum;
(function (providersEnum) {
    providersEnum[providersEnum["SYSTEM"] = 0] = "SYSTEM";
    providersEnum[providersEnum["GOOGLE"] = 1] = "GOOGLE";
})(providersEnum || (exports.providersEnum = providersEnum = {}));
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
