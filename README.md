# Saath: student cab sharing

Post a cab trip or join one that is already going, and split the fare with other students.

Heading to the airport, the railway station or home for the weekend? Saath helps students find others going the same way so the cab fare is shared instead of paid alone.

**Live demo:** https://the-aashirwad.github.io/SAATH/

## Screenshots

![Saath home page](screenshot-home.png)

![Post a ride form](screenshot-post.png)

## Features

- **Post a ride** with route, date, time, total cab fare and number of seats offered
- **Automatic fare split** so everyone can see what their share will be
- **Join a ride** by entering your name and mobile number
- **Search and filter** by pickup, destination and date
- **Sort** by leaving soonest, lowest share or most seats free
- **Popular destination chips** for one-tap filtering
- **My rides** tab to see rides you posted or joined
- **Form validation** for names and 10-digit Indian mobile numbers
- **Responsive design** that works on phones and desktops
- **Accessible** with a skip link, labelled form fields, keyboard-friendly dialogs and reduced-motion support

## Tech stack

- HTML
- CSS (custom properties, grid, flexbox, no frameworks)
- Vanilla JavaScript (no libraries)
- Google Fonts: Bricolage Grotesque and Instrument Sans

## Project structure

```
SAATH/
├── index.html   # page structure and dialogs
├── style.css    # all styling
└── script.js    # ride data, filtering, posting and joining
```

## Run it locally

No build step or installation is needed.

1. Download or clone the repository:
   ```bash
   git clone https://github.com/the-aashirwad/SAATH.git
   ```
2. Open `index.html` in your browser.

## Important note

This is a student project and has no backend. Rides are saved in your own browser (local storage), so other people will not see rides you post. Use the **Reset demo data** link in the footer to restore the sample rides.

Do not enter real personal details if you deploy this publicly, since a real version would need a server and proper data protection.

## Future ideas

- Backend and database so rides are shared between users
- Student login or college email verification
- Notifications when someone joins a ride
- Map view for pickup points

## License

This project is licensed under the [MIT License](LICENSE).
