Cypress.Commands.add('waitForAppLoad', () => {
  cy.get('.race-track', { timeout: 10000 }).should('be.visible');
});
