import { App, addIcon } from 'obsidian';
import { ballIcon, iconIdFor } from './icons';

/**
 * Gives Obsidian's built-in "Toggle <color> highlight" commands a ball in
 * their color, like the color tag commands have.
 *
 * Obsidian gives all six the same highlighter icon, so the mobile toolbar
 * shows six identical buttons. The balls use the theme variables that
 * Obsidian's own highlight color picker uses, so they match the highlight.
 *
 * Command icons are not public API: this sets `icon` on the registered
 * command, which the mobile toolbar reads when it is first shown.
 */
const HIGHLIGHT_COLORS = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'];

interface CommandRegistry {
	findCommand(id: string): { icon?: string } | undefined;
}

/** Applies the icons and returns a function that puts the old ones back. */
export function applyHighlightIcons(app: App): () => void {
	const commands = (app as unknown as { commands?: CommandRegistry }).commands;
	const restores: (() => void)[] = [];

	for (const color of HIGHLIGHT_COLORS) {
		const command = commands?.findCommand(`editor:toggle-highlight-${color}`);
		if (!command) continue;

		const iconId = iconIdFor(`highlight-${color}`);
		addIcon(iconId, ballIcon(`var(--color-${color})`));

		const previous = command.icon;
		command.icon = iconId;
		restores.push(() => {
			if (command.icon === iconId) command.icon = previous;
		});
	}

	return () => restores.forEach((restore) => restore());
}
