import {Request as ExpressReq, Response as ExpressRes, NextFunction as ExpressNext} from 'express';
import express from 'express';
import cookieParser from 'cookie-parser';
import * as RequestIp from 'request-ip';

import i18next from 'i18next';
import * as I18HttpMiddleware from 'i18next-http-middleware';
import { getErrorString } from '@/tslib/error';

global.expressApp_ = express();

export const app = global.expressApp_;


app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use(cookieParser());

app.use(I18HttpMiddleware.handle(i18next));
    

app.set('trust proxy', true);
app.use(RequestIp.mw());

app.use(express.json());

