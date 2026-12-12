const request = require("supertest");

let app;
let server;

jest.mock("fs", () => {
    const actualFs = jest.requireActual("fs");
    return {
        ...actualFs,
        promises: {
            readFile: jest.fn(),
            writeFile: jest.fn(),
        },
    };
});

const fs = require("fs").promises;

describe("API routes (real express server)", () => {
    beforeAll(async () => {
        process.env.PORT = "0";
        jest.isolateModules(() => {
            ({ app, server } = require("../index.js"));
        });

        await new Promise((resolve) => server.on("listening", resolve));
    });

    afterAll(() => {
        if (server && typeof server.close === "function") server.close();
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe("GET /recipes", () => {
        it("Success: returns 200 and JSON content (recipes list)", async () => {
            fs.readFile.mockResolvedValueOnce(
                JSON.stringify([{ id: "1", name: "A", ingredients: [], steps: [] }])
            );

            const res = await request(app).get("/recipes");

            expect(res.status).toBe(200);
            expect(res.headers["content-type"]).toMatch(/application\/json/);
        });
    });

    describe("PUT /update_recipe/:id", () => {
        it("Backend success case 1: returns 200 with message and updated recipe payload", async () => {
            const mockRecipes = [
                {
                    id: "1",
                    name: "Old Name",
                    description: "Old Desc",
                    timeRequired: "20 minutes",
                    servings: 2,
                    difficulty: "Easy",
                    ingredients: ["salt"],
                    steps: ["mix"],
                },
                {
                    id: "2",
                    name: "Other",
                    description: "Other Desc",
                    timeRequired: "10 minutes",
                    servings: 1,
                    difficulty: "Medium",
                    ingredients: ["x"],
                    steps: ["y"],
                },
            ];

            fs.readFile.mockResolvedValueOnce(JSON.stringify(mockRecipes));
            fs.writeFile.mockResolvedValueOnce();

            const payload = {
                name: "New Name",
                description: "New Desc",
                timeRequired: "30 mins",
                servings: 4,
                difficulty: "Hard",
                ingredients: ["flour", "water"],
                steps: ["knead", "bake"],
            };

            const res = await request(app)
                .put("/update_recipe/1")
                .set("Content-Type", "application/json")
                .send(payload);

            expect(res.status).toBe(200);
            expect(res.body).toEqual({
                message: "Recipe updated successfully!",
                recipe: expect.objectContaining({
                    id: "1",
                    name: "New Name",
                    description: "New Desc",
                    timeRequired: "30 mins",
                    servings: 4,
                    difficulty: "Hard",
                    ingredients: ["flour", "water"],
                    steps: ["knead", "bake"],
                }),
            });

            expect(fs.readFile).toHaveBeenCalledTimes(1);
            expect(fs.writeFile).toHaveBeenCalledTimes(1);
        });

        it('Backend error case 1: returns "No recipes file found." when backend cannot read/parse file', async () => {
            fs.readFile.mockRejectedValueOnce({ code: "ENOENT" });

            const res = await request(app)
                .put("/update_recipe/1")
                .set("Content-Type", "application/json")
                .send({ name: "Does not matter" });

            expect(res.status).toBe(404);
            expect(res.body).toEqual({ message: "No recipes file found." });
            expect(fs.writeFile).not.toHaveBeenCalled();
        });

        it('Backend error case 2: returns "Recipe not found for that id." when id does not exist', async () => {
            fs.readFile.mockResolvedValueOnce(
                JSON.stringify([{ id: "abc", name: "R1", ingredients: [], steps: [] }])
            );

            const res = await request(app)
                .put("/update_recipe/does-not-exist")
                .set("Content-Type", "application/json")
                .send({ name: "New" });

            expect(res.status).toBe(404);
            expect(res.body).toEqual({ message: "Recipe not found for that id." });
            expect(fs.writeFile).not.toHaveBeenCalled();
        });

        it("Backend error case 3: returns 500 with server error message when writeFile fails", async () => {
            fs.readFile.mockResolvedValueOnce(
                JSON.stringify([
                    {
                        id: "1",
                        name: "A",
                        description: "B",
                        timeRequired: "10 mins",
                        servings: 1,
                        difficulty: "Easy",
                        ingredients: ["x"],
                        steps: ["y"],
                    },
                ])
            );
            fs.writeFile.mockRejectedValueOnce(new Error("Write failed"));

            jest.spyOn(console, "error").mockImplementation(() => { });

            const res = await request(app)
                .put("/update_recipe/1")
                .set("Content-Type", "application/json")
                .send({ name: "Updated" });

            expect(res.status).toBe(500);
            expect(res.body).toEqual({ message: "Write failed" });
        });
    });
});

describe("Server startup branches (index.js)", () => {
    beforeAll(async () => {
        // Close the API server if it exists so it doesn't hold handles
        try {
            if (server && server.close) {
                await new Promise((res) => server.close(res));
            }
        } catch { }

        jest.resetModules();
        delete require.cache[require.resolve("../index.js")];
    });

    afterEach(() => {
        jest.resetModules();
        jest.dontMock("express");
        jest.restoreAllMocks();
    });

    it("Uses fallback port 5050 when process.env.PORT is not set and logs localhost", async () => {
        const logSpy = jest.spyOn(console, "log").mockImplementation(() => { });
        delete process.env.PORT;

        let addressObj = { address: "::", port: 5050 };
        jest.doMock("express", () => {
            const express = () => ({
                use: jest.fn(),
                post: jest.fn(),
                get: jest.fn(),
                put: jest.fn(),
                listen: (port, cb) => {
                    const srv = { address: () => addressObj, on: jest.fn() };
                    setImmediate(() => cb && cb());
                    return srv;
                },
            });
            express.static = jest.fn(() => (req, res, next) => next && next());
            return express;
        });

        let mod;
        jest.isolateModules(() => {
            delete require.cache[require.resolve("../index.js")];
            mod = require("../index.js");
        });

        await new Promise((r) => setImmediate(r));
        expect(logSpy).toHaveBeenCalled();
        const msg =
            logSpy.mock.calls.find(([m]) => String(m).includes("Demo project at:"))?.[0] ||
            "";
        expect(String(msg)).toContain("http://localhost:5050");
        mod.server && mod.server.close && mod.server.close();
    });

    it("Logs real address when server address is not '::'", async () => {
        const logSpy = jest.spyOn(console, "log").mockImplementation(() => { });
        delete process.env.PORT;

        let addressObj = { address: "1.2.3.4", port: 7777 };
        jest.doMock("express", () => {
            const express = () => ({
                use: jest.fn(),
                post: jest.fn(),
                get: jest.fn(),
                put: jest.fn(),
                listen: (port, cb) => {
                    const srv = { address: () => addressObj, on: jest.fn() };
                    setImmediate(() => cb && cb());
                    return srv;
                },
            });
            express.static = jest.fn(() => (req, res, next) => next && next());
            return express;
        });

        let mod;
        jest.isolateModules(() => {
            delete require.cache[require.resolve("../index.js")];
            mod = require("../index.js");
        });

        await new Promise((r) => setImmediate(r));
        expect(logSpy).toHaveBeenCalled();
        const msg =
            logSpy.mock.calls.find(([m]) => String(m).includes("Demo project at:"))?.[0] ||
            "";
        expect(String(msg)).toContain("http://1.2.3.4:7777");
        mod.server && mod.server.close && mod.server.close();
    });

    it("Does not log when server.address() returns falsy", async () => {
        const logSpy = jest.spyOn(console, "log").mockImplementation(() => { });
        delete process.env.PORT;

        let addressObj = undefined;
        jest.doMock("express", () => {
            const express = () => ({
                use: jest.fn(),
                post: jest.fn(),
                get: jest.fn(),
                put: jest.fn(),
                listen: (port, cb) => {
                    const srv = { address: () => addressObj, on: jest.fn() };
                    setImmediate(() => cb && cb());
                    return srv;
                },
            });
            express.static = jest.fn(() => (req, res, next) => next && next());
            return express;
        });

        let mod;
        jest.isolateModules(() => {
            delete require.cache[require.resolve("../index.js")];
            mod = require("../index.js");
        });

        await new Promise((r) => setImmediate(r));
        const hasDemoLog = logSpy.mock.calls.some(([m]) =>
            String(m).includes("Demo project at:")
        );
        expect(hasDemoLog).toBe(false);
        mod.server && mod.server.close && mod.server.close();
    });
});
