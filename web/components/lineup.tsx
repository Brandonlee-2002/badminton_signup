import type { Player } from "@/lib/types";

export function Lineup({ players, className = "" }: { players: Player[]; className?: string }) {
  return (
    <ol className={`lineup ${className}`}>
      {players.map((player, index) => (
        <li key={player.id}>
          <span className="player-number">{String(index + 1).padStart(2, "0")}</span>
          <span className="player-name">{player.name}</span>
        </li>
      ))}
    </ol>
  );
}
