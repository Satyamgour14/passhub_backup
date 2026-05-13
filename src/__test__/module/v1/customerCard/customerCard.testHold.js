// import app from "~/index";
// import request from 'supertest';
// import path from "path";
// import { LocalStorage } from "node-localstorage";


// var localStorage = new LocalStorage(path.join(process.cwd(), 'src/__test__/localStorage')),
//     apiHeader = JSON.parse(localStorage.getItem('apiHeader')),
//     cardToken = JSON.parse(localStorage.getItem('cardToken')),
//     customerDetails = JSON.parse(localStorage.getItem('authUserData')).customerSignupDetails;

// describe('Customer cards module test cases', () => {

//     var returnAddedCardId = '';

//     // create event API
//     test('login with customer-user to set new token in headers', async () => {
//         let data = { ...customerDetails },
//             sendData = { 'email': data.email, 'password': data.password, 'user_type': data.user_type };
//         const response = await request(app).post('/v1/customer/login').set(apiHeader).send(sendData),
//             resBody = response.body;
//         expect(resBody.data).toHaveProperty('token');
//         apiHeader['access-token'] = resBody.data.token;
//     });

// // ------------------- Start add customer cards api test cases --------------------------------------

// test('test endpoints /cards/customer when any header missing or entered wrong', async () => {
//     var checkHeader = { ...apiHeader };
//     checkHeader['api-key'] = '';
//     const response = await request(app).post('/v1/cards/customer').set(checkHeader);

//     expect(response.body.code).toBe(100);
// });

//     test('test endpoints /cards/customer when invalid token', async () => {
//         var checkHeader = { ...apiHeader }
//         checkHeader['access-token'] = apiHeader['access-token'] + 'aahshgasgh';
//         const response = await request(app).post('/v1/cards/customer').set(checkHeader);

//         expect(response.body.code).toBe(104);
//     });

//     test('test endpoints /cards/customer when invalid card token', async () => {

//         const response = await request(app).post('/v1/cards/customer').set(apiHeader).send({ 'card_token': cardToken['invalidCardToken'] });

//         expect(response.body.code).toBe("No such token: 'tok_visas123'");
//     });

//     test('test endpoints /cards/customer when payment card added successfully', async () => {

//         const response = await request(app).post('/v1/cards/customer').set(apiHeader).send({ 'card_token': cardToken['validCardToken'] });

//         expect(response.body.code).toBe(200);
//     });

//     test('test endpoints /cards/customer when payment card already exist', async () => {

//         const response = await request(app).post('/v1/cards/customer').set(apiHeader).send({ 'card_token': cardToken['validCardToken'] });

//         expect(response.body.code).toBe(162);
//     });

//     // ------------------- End add customer cards api test cases --------------------------------------

//     // ------------------- Start customer cards list api test cases --------------------------------------

//     test('test endpoints /cards/customer when any header missing or entered wrong', async () => {
//         var checkHeader = { ...apiHeader };
//         checkHeader['api-key'] = '';
//         const response = await request(app).get('/v1/cards/customer').set(checkHeader);

//         expect(response.body.code).toBe(100);
//     });

//     test('test endpoints /cards/customer when invalid token', async () => {
//         var checkHeader = { ...apiHeader }
//         checkHeader['access-token'] = apiHeader['access-token'] + 'aahshgasgh';
//         const response = await request(app).get('/v1/cards/customer').set(checkHeader);

//         expect(response.body.code).toBe(104);
//     });

//     test('test endpoints /cards/customer when added payment cards list displayed successfully', async () => {

//         const response = await request(app).get('/v1/cards/customer').set(apiHeader);

//         expect(response.body.code).toBe(200);
//         expect(response.body.data).toHaveProperty('cardData');
//         expect(response.body.data.cardData[0]).toHaveProperty('brand');
//         expect(response.body.data.cardData[0]).toHaveProperty('exp_month');
//         expect(response.body.data.cardData[0]).toHaveProperty('exp_year');
//         expect(response.body.data.cardData[0]).toHaveProperty('id');
//         expect(response.body.data.cardData[0]).toHaveProperty('isDefault');
//         expect(response.body.data.cardData[0]).toHaveProperty('last4');
//         expect(response.body.data.cardData[0]).toHaveProperty('object');
//     });

//     // ------------------- End customer cards list api test cases --------------------------------------

//     // ------------------- Start customer cards list api test cases --------------------------------------

//     test('test endpoints /card/customer/card_id when any header missing or entered wrong', async () => {
//         var checkHeader = { ...apiHeader };
//         checkHeader['api-key'] = '';
//         const response = await request(app).put(`/v1/card/customer/${cardToken['addedCardId']}`).set(checkHeader);

//         expect(response.body.code).toBe(100);
//     });

//     test('test endpoints /card/customer/card_id when invalid token', async () => {
//         var checkHeader = { ...apiHeader }
//         checkHeader['access-token'] = apiHeader['access-token'] + 'aahshgasgh';
//         const response = await request(app).put(`/v1/card/customer/${cardToken['addedCardId']}`).set(checkHeader);

//         expect(response.body.code).toBe(104);
//     });

//     test('test endpoints /card/customer/card_id when invalid payment card id', async () => {

//         const response = await request(app).put(`/v1/card/customer/${cardToken['addedInvalidCardId']}`).set(apiHeader).send({ 'card_token': cardToken['validCardToken'] });

//         expect(response.body.code).toBe(164);
//     });

//     test('test endpoints /card/customer/card_id when invalid payment card token', async () => {

//         console.log(cardToken['addedCardId']);
//         const response = await request(app).put(`/v1/card/customer/${cardToken['addedCardId']}`).set(apiHeader).send({ 'card_token': cardToken['validCardToken'] });

//         expect(response.body.code).toBe(200);
//     });

// });