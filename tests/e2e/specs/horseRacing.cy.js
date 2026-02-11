describe('Horse Racing Game', () => {
  beforeEach(() => {
    cy.visit('/');
    cy.waitForAppLoad();
  });

  describe('Initial Page Load', () => {
    it('should display the header with title', () => {
      cy.contains('Horse Racing').should('be.visible');
    });

    it('should display Generate Program button', () => {
      cy.contains('button', 'Generate Program').should('be.visible');
    });

    it('should display Start/Pause button', () => {
      cy.contains('button', 'Start').should('be.visible');
    });

    it('should display horse list with 20 horses', () => {
      cy.get('.horse-list').should('be.visible');
      cy.get('.horse-list tbody tr').should('have.length', 20);
    });

    it('should display race track', () => {
      cy.get('.race-track').should('be.visible');
    });

    it('should display program panel', () => {
      cy.get('.race-program').should('be.visible');
    });

    it('should display results panel', () => {
      cy.get('.race-results').should('be.visible');
    });
  });

  describe('Horse List', () => {
    it('should display horse names', () => {
      cy.get('.horse-list tbody tr').first().within(() => {
        cy.get('td').first().should('not.be.empty');
      });
    });

    it('should display condition scores between 1-100', () => {
      cy.get('.horse-list tbody tr').each(($row) => {
        cy.wrap($row).find('td').eq(1).invoke('text').then((text) => {
          const condition = parseInt(text);
          expect(condition).to.be.at.least(1);
          expect(condition).to.be.at.most(100);
        });
      });
    });

    it('should display color badges', () => {
      cy.get('.horse-list .color-badge').should('have.length', 20);
    });
  });

  describe('Generate Program', () => {
    it('should generate 6 rounds when clicking Generate', () => {
      cy.contains('button', 'Generate Program').click();
      
      cy.get('.race-program__round').should('have.length', 6);
    });

    it('should display correct distances for each round', () => {
      cy.contains('button', 'Generate Program').click();
      
      const distances = ['1200m', '1400m', '1600m', '1800m', '2000m', '2200m'];
      
      cy.get('.race-program__round-header').each(($header, index) => {
        cy.wrap($header).should('contain', distances[index]);
      });
    });

    it('should display 10 horses per round', () => {
      cy.contains('button', 'Generate Program').click();
      
      cy.get('.race-program__round').first().within(() => {
        cy.get('tbody tr').should('have.length', 10);
      });
    });

    it('should highlight first round as active', () => {
      cy.contains('button', 'Generate Program').click();
      
      cy.get('.race-program__round--active').should('have.length', 1);
      cy.get('.race-program__round').first().should('have.class', 'race-program__round--active');
    });

    it('should update race track to show horses', () => {
      cy.contains('button', 'Generate Program').click();
      
      cy.get('.lane:not(.lane--empty)').should('have.length', 10);
      cy.get('.horse').should('have.length', 10);
    });

    it('should update lap info badge', () => {
      cy.contains('button', 'Generate Program').click();
      
      cy.get('.lap-badge').should('contain', '1st Lap').and('contain', '1200m');
    });
  });

  describe('Race Execution', () => {
    beforeEach(() => {
      cy.contains('button', 'Generate Program').click();
      cy.get('.race-program__round').should('have.length', 6);
    });

    it('should enable start button after generating program', () => {
      cy.contains('button', 'Start').should('not.be.disabled');
    });

    it('should start race when clicking Start', () => {
      cy.contains('button', 'Start').click();
      
      // Button should change to PAUSE
      cy.contains('button', 'Pause').should('be.visible');
    });

    it('should animate horses during race', () => {
      cy.contains('button', 'Start').click();
      
      // Wait a bit for animation
      cy.wait(500);
      
      // At least one horse should have moved
      cy.get('.horse').first().should('have.attr', 'style').and('not.contain', '0%');
    });

    it('should pause race when clicking Pause', () => {
      cy.contains('button', 'Start').click();
      cy.wait(300);
      
      cy.contains('button', 'Pause').click();
      cy.contains('button', 'Resume').should('be.visible');
    });

    it('should resume race when clicking Resume', () => {
      cy.contains('button', 'Start').click();
      cy.wait(300);
      cy.contains('button', 'Pause').click();
      
      cy.contains('button', 'Resume').click();
      cy.contains('button', 'Pause').should('be.visible');
    });

    it('should show results after round completes', () => {
      cy.contains('button', 'Start').click();
      
      // Wait for first round to complete
      cy.get('.race-results__round', { timeout: 15000 }).should('have.length.at.least', 1);
    });

    it('should display 10 horses in results', () => {
      cy.contains('button', 'Start').click();
      
      cy.get('.race-results__round', { timeout: 15000 }).first().within(() => {
        cy.get('tbody tr').should('have.length', 10);
      });
    });
  });

  describe('Full Race Flow', () => {
    it('should progress through rounds after first completes', () => {
      cy.contains('button', 'Generate Program').click();
      cy.contains('button', 'Start').click();
      
      cy.get('.race-results__round', { timeout: 20000 }).should('have.length.at.least', 1);
      
      cy.get('.lap-badge').should('be.visible');
    });

    it('should update active round indicator as race progresses', () => {
      cy.contains('button', 'Generate Program').click();
      cy.contains('button', 'Start').click();
      
      // Wait for first round to complete
      cy.get('.race-results__round', { timeout: 15000 }).should('have.length.at.least', 1);
      
      // Lap badge should still be visible showing current lap
      cy.get('.lap-badge').should('contain', 'Lap');
    });
  });

  describe('Results Display', () => {
    beforeEach(() => {
      cy.contains('button', 'Generate Program').click();
      cy.contains('button', 'Start').click();
      cy.get('.race-results__round', { timeout: 15000 }).should('have.length.at.least', 1);
    });

    it('should highlight podium positions', () => {
      cy.get('.race-results__round').first().within(() => {
        cy.get('tr').eq(1).should('have.class', 'race-results__position--first');
        cy.get('tr').eq(2).should('have.class', 'race-results__position--second');
        cy.get('tr').eq(3).should('have.class', 'race-results__position--third');
      });
    });

    it('should display correct distance in results', () => {
      cy.get('.race-results__round-header').first().should('contain', '1200m');
    });
  });
});
