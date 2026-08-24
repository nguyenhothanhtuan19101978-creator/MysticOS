import {
describe,
expect,
it,
}
from "vitest";


import {
BicanhConsultationGateway,
}
from "../BicanhConsultationGateway";



describe(
"Bicanh Consultation Channel",
()=>{


it(
"answers member HOW question",
()=>{


const gateway =
new BicanhConsultationGateway();



const response =
gateway.consult({

requester:
"COUNCIL_MEMBER",


question:
"Làm thế nào lấy Evidence?",


kind:
"HOW",

});



expect(response.source)
.toBe(
"BICANH"
);



expect(
response.references.length
)
.toBeGreaterThan(0);



});


});