import * as Db from '../../../db';

import { getReqParam, requireQueryParam } from '../../../tsback/req/req_params';
import { registerApiSession } from '../../../server/register';
import { respondJson, respondJsonData } from '../../../tsback/req/req_response';
import { ObjectId } from 'mongodb';
import { Permissions } from '@src/tsmudbase/permissions_setup';



registerApiSession('estimate/rename', async (req, res, session) => {
    session.assertPermission(Permissions.EstimateEditInformation);

    let estimateId = new ObjectId(requireQueryParam(req, 'estimateId'));
    let fieldKey = requireQueryParam(req, 'fieldKey');
    let fieldValue = requireQueryParam(req, 'fieldValue');

    let estimates = Db.getEstimatesCollection();

    if (fieldKey && fieldValue) {
        let result = await estimates.updateOne(
            { _id: estimateId },
            {
                $set: {
                    [fieldKey]: fieldValue,
                },
            }
        );
    }

    let currentEstimateData = await estimates.findOne({ _id: estimateId });


    respondJson(res, currentEstimateData);
});
