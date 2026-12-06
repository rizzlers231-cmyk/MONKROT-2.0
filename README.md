# Monkrot Jungle 3D (multiplayer)

A 3D gorilla smash game. Open the page, and everyone who opens the same link plays in the same jungle.

## Run it on your computer
    npm install
    npm start
Then open http://localhost:3000 in two browser tabs.

## Put it on Render
1. Create a free account at render.com and a free GitHub account.
2. Make a new GitHub repository and upload everything in this folder (not node_modules).
3. In Render: New, then Web Service, then pick your repository.
4. Settings: Runtime Node, Build Command `npm install`, Start Command `npm start`. (render.yaml already says this, so a Blueprint deploy also works.)
5. Click Create. When it finishes, Render gives you a link like https://monkrot-jungle.onrender.com. Send that link to your friends.

The free plan goes to sleep after a while with no visitors, so the first load can take about a minute.

## Controls
Click the game to capture the mouse (Esc releases). The mouse steers. Left click or Q is your left hand, right click or E is your right hand. Alternate hands to build speed, both together to leap. Touch a monkey or another player while moving fast to smash them. F or the SMASH button also swings. B opens the shop.
