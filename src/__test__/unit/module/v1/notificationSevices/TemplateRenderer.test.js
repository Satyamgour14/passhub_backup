const { renderTemplate } = require('../../../../../services/notification/TemplateRenderer'); // Adjust the path accordingly

describe('renderTemplate', () => {
    it('should render a template with simple placeholders', () => {
        const template = 'Hello, {{name}}!';
        const payload = { name: 'John' };

        const result = renderTemplate(template, payload);
        expect(result).toBe('Hello, John!');
    });

    it('should render a template with multiple placeholders', () => {
        const template = 'Hello, {{firstName}} {{lastName}}!';
        const payload = { firstName: 'John', lastName: 'Doe' };

        const result = renderTemplate(template, payload);
        expect(result).toBe('Hello, John Doe!');
    });
});
