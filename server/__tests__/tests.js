const { expect } = require('@jest/globals');
const supertest = require('supertest');
const app = require('../server');
const results = require('./results.json')

test('GET /station/<PUT_ID_HERE>', async () => {

  // const name = await supertest(app).get('/author/name')
  //   .then(res => res.body.data);

  await supertest(app).get('/station/<PUT_ID_HERE>')
    .expect(200)
    .then((res) => {
      expect(res.body.data).not.toEqual("John Doe");
    });
});

// EXAMPLES
// test('GET /author/pennkey', async () => {
//   const name = await supertest(app).get('/author/name')
//     .then(res => res.body.data);

//   await supertest(app).get('/author/pennkey')
//     .expect(200)
//     .then((res) => {
//       expect(res.body.data).not.toEqual("jdoe");
//       expect(res.body.data).not.toEqual(name);

//       expect(res.body).toStrictEqual({
//         song_id: expect.any(String),
//         title: expect.any(String),
//       });

//       expect(res.body[22]).toStrictEqual(results.top_songs_all_22)
//     });
// });