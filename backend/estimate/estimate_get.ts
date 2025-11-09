import * as Db from '../../../db';

import { requireQueryParam } from '../../../tsback/req/req_params';
import { registerApiSession } from '../../../server/register';
import { respondJsonData } from '../../../tsback/req/req_response';
import { ObjectId } from 'mongodb';



registerApiSession('estimate/get', async (req, res, session) => {
    let estimateId = new ObjectId(requireQueryParam(req, 'estimateId'));

    let estimates = Db.getEstimatesCollection();

    let currentEstimateData = await estimates.findOne({ _id: estimateId });

    respondJsonData(res, currentEstimateData);
});
