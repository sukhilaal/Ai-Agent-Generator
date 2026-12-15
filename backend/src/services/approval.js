import{Approval}from'../models/index.js';
export async function createApproval({userId,agentId,threadId,actionType,details}){const item=await Approval.create({userId,agentId,threadId,actionType,details});return{approvalId:item._id,status:'pending',message:'This action is waiting for your approval.'}}
