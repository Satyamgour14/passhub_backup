const Handlebars = require('handlebars');

function renderTemplate(template, payload) {
    const compiledTemplate = Handlebars.compile(template);
    return compiledTemplate(payload);
}

module.exports = { renderTemplate };
