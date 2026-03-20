import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

window.Pusher = Pusher;

const echo = new Echo({
    broadcaster: 'pusher',
    key: '1becd84c25f307b648d4',
    cluster: 'ap1',
    forceTLS: false, // Set to false since we disabled SSL in backend config
    enabledTransports: ['ws', 'wss'],
    authEndpoint: 'http://127.0.0.1:8000/api/broadcasting/auth',
    auth: {
        headers: {
            get Authorization() {
                return `Bearer ${localStorage.getItem('auth_token')}`;
            }
        },
    },
});

export default echo;
