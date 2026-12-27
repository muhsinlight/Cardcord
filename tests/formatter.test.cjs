const assert = require('node:assert/strict');
const test = require('node:test');
const { formatTrelloAction, COLORS } = require('../src/formatter');

test('ignores missing actions', () => {
  assert.equal(formatTrelloAction(null), null);
  assert.equal(formatTrelloAction({}), null);
});

test('formats a comment with the card link and author', () => {
  const result = formatTrelloAction({
    action: {
      type: 'commentCard',
      date: '2026-01-01T00:00:00Z',
      memberCreator: { fullName: 'Example User', username: 'example' },
      data: {
        card: { name: 'Example card', shortLink: 'example' },
        text: 'A comment',
      },
    },
  });
  const [embed] = result.embeds;
  assert.equal(embed.url, 'https://trello.com/c/example');
  assert.equal(embed.color, COLORS.AMBER);
  assert.match(embed.description, /A comment/);
  assert.match(embed.author.name, /Example User/);
});
