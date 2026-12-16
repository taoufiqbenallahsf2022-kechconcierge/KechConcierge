import { Text } from "./Typography";

import { openContentLink } from "../lib/links";
import { colors, styles } from "./ui";
export default function MessageText({
  text,
  mine = false,
}: {
  text: string;
  mine?: boolean;
}) {
  const pieces = text.split(
    /(\[[^\]]+\]\((?:https?:\/\/[^\s)]+|\/[^\s)]*)\))/g,
  );
  return (
    <Text selectable style={[styles.body, mine && { color: "white" }]}>
      {pieces.map((piece, i) => {
        const match = piece.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        return match ? (
          <Text
            key={i}
            accessibilityRole="link"
            style={{
              color: mine ? "white" : colors.orange,
              textDecorationLine: "underline",
            }}
            onPress={() => openContentLink(match[2])}
          >
            {match[1]}
          </Text>
        ) : (
          piece
        );
      })}
    </Text>
  );
}
