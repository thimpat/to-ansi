const chai = require("chai");
const {
    getTextFromRgb, getTextFromHex, getTextFromHsl, getTextFromColor,
    hexToRgb, rgbToHex, rgbToAnsi256, rgbStringToRgb, rgbStringToHex, hue2rgb, colorNameToHex, fromColor
} = require("../index.cjs");
const expect = chai.expect;
const chaiAlmost = require("chai-almost");

chai.use(chaiAlmost());

describe("The module", () =>
{
    it("omits generated padding while preserving styles and input whitespace", () =>
    {
        const text = " Hello ";
        const cases = [
            [getTextFromColor, {fg: "white", bg: "white"}],
            [getTextFromRgb, {fg: {red: 255, green: 255, blue: 255}, bg: {red: 255, green: 255, blue: 255}}],
            [getTextFromHsl, {fg: {hue: 1 / 6, saturation: 1, lightness: 1}, bg: {hue: 1 / 6, saturation: 1, lightness: 1}}],
            [getTextFromHex, {fg: "#ffffff", bg: "#ffffff"}]
        ];

        for (const [format, colors] of cases)
        {
            const options = {...colors, isBold: true};
            expect(format(text, {...options, noPadding: true})).to.equal("\x1b[38;5;231m\x1b[48;5;231m\x1b[1m" + text + "\x1b[0m");
            expect(format(text, options)).to.equal("\x1b[38;5;231m \x1b[1D\x1b[48;5;231m \x1b[1D\x1b[1m\x1b[1D" + text + "\x1b[0m\x1b[1D");
        }
        expect(getTextFromColor(text, {noPadding: true})).to.equal(text);
    });

    describe("#hue2rgb", () =>
    {
        it("should return a 235 when the input is a level of grey", function ()
        {
            const result = hue2rgb(-0.5, 0.34, 1.5);
            expect(result).to.almost.equal(0.34);
        });

        it("should return a 235 when the input is a level of grey", function ()
        {
            const result = hue2rgb(-0.5, 0.34, -0.5);
            expect(result).to.almost.equal(0.34);
        });

        it("should return a 235 when the input is a level of grey", function ()
        {
            const result = hue2rgb(-0.5, 0.34, 0.1);
            expect(result).to.almost.equal(0.004);
        });

    });

    describe("#rgbToAnsi256", () =>
    {
        it("should return a 235 when the input is a level of grey", function ()
        {
            const result = rgbToAnsi256(43, 43, 43);
            expect(result).to.equal(235);
        });

        it("should return a 231 when the input is a bright level of white/grey", function ()
        {
            const result = rgbToAnsi256(255, 255, 255);
            expect(result).to.equal(231);
        });
    });

    describe("#colorNameToHex", () =>
    {
        it("should return some html code when a color name is given", function ()
        {
            const result = colorNameToHex("green");
            expect(result).to.equal("#008000");
        });

        it("should return an empty string when an unknown color name is given", function ()
        {
            const result = colorNameToHex("lorga");
            expect(result).to.be.empty;
        });
    });

    describe("#hexToRgb", () =>
    {
        it("should return rgb white when hex is white", function ()
        {
            const result = hexToRgb("#fff");
            expect(result).to.deep.equal({red: 255, blue: 255, green: 255});
        });
    });

    describe("#rgbToHex", () =>
    {
        it("should return white color when rgb is white", function ()
        {
            const result = rgbToHex({red: 255, blue: 255, green: 255});
            expect(result).to.equal("#ffffff");
        });
    });

    describe("#rgbStringToRgb", () =>
    {
        it("should return rgb code when input is a string", function ()
        {
            const result = rgbStringToRgb("rgb(0, 15, 255)");
            expect(result).to.deep.equal({red: 0, green: 15, blue: 255});
        });

        it("should return null when one of the color level is superior to 255", function ()
        {
            const result = rgbStringToRgb("rgb(0, 15, 300)");
            expect(result).to.be.null;
        });

        it("should return null when the input has more than 3 values", function ()
        {
            const result = rgbStringToRgb("rgb(0, 15, 25, 21)");
            expect(result).to.be.null;
        });
    });

    describe("#rgbStringToHex", () =>
    {
        it("should return rgb code when input is a string", function ()
        {
            const result = rgbStringToHex("rgb(0, 15, 255)");
            expect(result).to.equal("#000fff");
        });

        it("should return null when one of the color level is superior to 255", function ()
        {
            const result = rgbStringToHex("rgb(0, 15, 300)");
            expect(result).to.be.null;
        });
     });

    describe("#getTextFromRgb", () =>
    {
        it("should return a formatted text for terminal when given rbg colors", function ()
        {
            const result = getTextFromRgb("Hey! you", {fg: {red: 255, green: 0, blue: 0}});
            expect(result).to.contain("[38;5;196m ");
        });
    });

    describe("#getTextFromHex", () =>
    {
        it("should return a formatted text for terminal when given hex colors", function ()
        {
            const result = getTextFromHex("Hey! you", {fg: "#00AA00", bg: "#CC4400"});
            expect(result).to.contain("[48;5;166m ");
        });
    });

    describe("#fromColor", () =>
    {
        it("should return an empty string when given an empty value", function ()
        {
            const result = fromColor("");
            expect(result).to.equal("");
        });
        it("should return an empty string when given an empty value", function ()
        {
            const result = fromColor("");
            expect(result).to.equal("");
        });
    });

    describe("#getTextFromColor", () =>
    {
        it("should return a formatted text for terminal when given color name", function ()
        {
            const result = getTextFromColor("Hey! you", {fg: "green", bg: "orange"});
            expect(result).to.contain("[38;5;34m \u001b[1D\u001b[48;5;214m");
        });

        it("should return a formatted text for terminal when given an HTML color code", function ()
        {
            const result = getTextFromColor("Hey! you", {fg: "#878787"});
            expect(result).to.contain("\u001b[38;5;244m \u001b[1");
        });

        it("should return a formatted text for terminal when given an RGB color code", function ()
        {
            const result = getTextFromColor("Hey! you", {fg: {red: 30, green: 20, blue: 40}});
            expect(result).to.contain("\u001b[38;5;58m \u001b[1D");
        });

        it("should return a formatted text for terminal when given an RGB color code without prefix with a hash", function ()
        {
            const result = getTextFromColor("Hey! you", {fg: "00ff00"});
            expect(result).to.contain("\u001b[38;5;46m \u001b[1D");
        });

        it("should return a formatted text for terminal when given an HSL color code", function ()
        {
            const result = getTextFromColor("Hey! you", {fg: {hue: 0.5, saturation: 0.5, lightness: 0.5}});
            expect(result).to.contain("\u001b[38;5;80m \u001b[1D");
        });

        it("should return the same text when missing the color argument", function ()
        {
            const result = getTextFromColor("Hey! you");
            expect(result).to.contain("Hey! you");
        });

        it("should return the same text when given an empty color code", function ()
        {
            const result = getTextFromColor("Hey! you", {fg: ""});
            expect(result).to.equal("Hey! you");
        });

        it("should return the same text when given invalid color name", function ()
        {
            const result = getTextFromColor("Hey! you", {fg: "zzzasd"});
            expect(result).to.equal("Hey! you");
        });
    });

    describe("#getTextFromHsl", () =>
    {
        it("should return a formatted text for terminal when given hsl colors", function ()
        {
            const result = getTextFromHsl("Okay", {
                fg         : {hue: 0.5, saturation: 0.5, lightness: 0.5},
                bg         : {hue: 0, saturation: 0, lightness: 0},
                isUnderline: true,
                isReversed : true,
                isBold     : true
            });
            expect(result).to.contain("[38;5;80m \u001b[1D\u001b");
        });

    });

});