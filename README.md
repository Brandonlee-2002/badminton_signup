# Badminton Signup Manager

A small Flask + SQLite app for hosting badminton session signup pages.

## Features

- Create multiple badminton sessions from an organizer dashboard
- Shareable public URLs for each session
- Individual player signup and a waitlist when the session is full
- Maximum player capacity
- Venue/map link and downloadable calendar event
- Court list and organizer deletion controls
- SQLite database with no external database service required
- Private self-unsign links for players, with automatic waitlist promotion

## Run locally

```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
export ADMIN_PASSWORD='use-a-strong-password'
export SECRET_KEY='use-a-long-random-secret'
python app.py
```

Open `http://127.0.0.1:5000`, then select **Organizer**. The SQLite database is created automatically.

## Public signup page

Each event has a shareable public page at:

```text
https://YOUR_DOMAIN/j/<public_code>
```

Create or open an event from **Organizer**, then use **Open public page** to copy
the event link and share it with players. The public page contains the session
details, roster, waitlist, signup form, map links, and calendar download.

After a player signs up, they are sent to a private management link where they
can edit their name or cancel their signup. Do not share that management link;
the public `/j/<public_code>` page is the link intended for the badminton group.

## Hosting note

This application requires a server capable of running Flask and storing SQLite data. Configure `ADMIN_PASSWORD` and `SECRET_KEY` in the hosting environment, start the app with the appropriate WSGI or application-server configuration, then visit `/admin` to create the first session.

Share the generated public session URL with the badminton group. Once the capacity is reached, new players are automatically placed on the waitlist. When an organizer removes a confirmed player from the admin dashboard, the first waitlisted player is promoted automatically.

After a player signs up, the page opens a private signup-management link. Players can edit their name or cancel their signup from that page. They should keep the link private; cancelling removes their signup and promotes the first waitlisted player when applicable.

## Important security note

Change the default admin password before publishing. This starter app intentionally keeps the admin area simple. For a larger public deployment, add CSRF protection, rate limiting, and per-organizer accounts.

## AI usage

This website was developed with assistance from AI during the design, implementation, debugging, and usability-review process.

AI assistance was used to:

- Build and refine the Flask application structure and user interface
- Add player signup, waitlist, editing, and self-unsign functionality
- Create private signup-management tokens so players can manage only their own entries
- Add event editing tools for organizers
- Improve responsive layouts for desktop, tablet, and mobile screens
- Add Apple Maps and Google Maps links
- Make URLs in event notes clickable while safely escaping other text
- Diagnose deployment errors and template/backend mismatches
- Add validation, database migration support, and syntax checks

The application code, deployment configuration, and user-facing behavior were reviewed and adjusted by the project owner. AI-generated changes should still be tested before production use, especially authentication, database migrations, and deployment settings.
