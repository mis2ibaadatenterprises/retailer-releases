/* Retailer Connect — Firebase messaging service worker
 *
 * This exists only so Chrome can hand a push message to Firebase while
 * the app is closed. It deliberately does NOT register an
 * onBackgroundMessage handler: the sender puts a `notification` block
 * on every message, which the SDK displays by itself. Adding a handler
 * as well would show each notification twice.
 *
 * It is registered from index.html with an explicit narrow scope
 * ('./fcm/'). That matters: a service worker's default scope is its own
 * folder, so registering this at './' would take over from sw.js and
 * kill the app's offline cache. Push delivery does not care about
 * scope, so a scope nobody navigates to is the safe choice.
 *
 * The values below are the Firebase web config. They are public by
 * design — the same values ship inside every Firebase web app — and
 * the API key is restricted to this project.
 */

importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey:            'AIzaSyC8xwSTi0EWNZx0MX6j9nBsCLLvc_5avtY',
  authDomain:        'retailer-connect-7e316.firebaseapp.com',
  projectId:         'retailer-connect-7e316',
  messagingSenderId: '678018110416',
  appId:             '1:678018110416:web:ccea85137d33feeed5dfd5'
});

firebase.messaging();
