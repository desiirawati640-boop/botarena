# BotArena — Sealed-Bid Duel Arena

Open game/index.html in desktop Chrome (or serve repo root). Autonomous bots duel over 30 sealed-bid delivery orders, twice with seats swapped. Screens: Arena, Replay, Leaderboard, Version comparison, Developer.

Bot interface: decide(state) -> integer bid | null. State: order size/ceiling/index, own remaining capacity, seat, orders left, revealed history. Valid bid: 3*size < bid <= ceiling with enough capacity. Add a bot on Developer screen.
