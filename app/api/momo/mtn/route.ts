import { NextResponse } from "next/server"
export async function POST(req: Request){
  const { phone, user, amount } = await req.json();
  const transId = Date.now().toString();
  const subKey = process.env.MTN_SUB_KEY;
  // 1. Get token
  const tokenRes = await fetch("https://momodeveloper.mtn.com/collection/token/",{
    method:"POST",
    headers:{ "Ocp-Apim-Subscription-Key": subKey!, "Authorization": "Basic "+Buffer.from(`${process.env.MTN_API_USER}:${process.env.MTN_API_KEY}`).toString('base64') }
  });
  const { access_token } = await tokenRes.json();
  // 2. Request to Pay
  await fetch("https://momodeveloper.mtn.com/collection/v1_0/requesttopay",{
    method:"POST",
    headers:{
      "Authorization": `Bearer ${access_token}`,
      "X-Reference-Id": transId,
      "X-Target-Environment": "mtnuganda",
      "Ocp-Apim-Subscription-Key": subKey!,
      "Content-Type":"application/json"
    },
    body: JSON.stringify({
      amount, currency:"UGX", externalId: transId,
      payer:{ partyIdType:"MSISDN", partyId: phone },
      payerMessage:"DATPO Internet", payeeNote:`User ${user}`
    })
  });
  return new NextResponse(`MTN Prompt sent to ${phone}. Enter PIN to pay ${amount} UGX for ${user}. Internet will auto-activate.`);
}
