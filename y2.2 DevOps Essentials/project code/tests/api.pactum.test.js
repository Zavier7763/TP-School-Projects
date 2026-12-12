const { spec, request: pactumRequest } = require("pactum");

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

let app;
let server;
let logspy;

beforeAll(() => {
    logspy = jest.spyOn(console, "error").mockImplementation(() => { });
});

beforeAll(async () => {
    process.env.PORT = "0";

    ({ app, server } = require("../index.js"));

    await new Promise((resolve) => server.on("listening", resolve));

    const addr = server.address();
    const port = typeof addr === "string" ? null : addr.port;
    pactumRequest.setBaseUrl(`http://127.0.0.1:${port}`);
});

afterAll(() => {
    if (server) server.close();
    if (logspy) logspy.mockRestore();
});

beforeEach(() => {
    jest.clearAllMocks();
});

describe("[Pactum] GET /recipes", () => {
    it("Success: returns 200 and JSON content (recipes list)", async () => {
        await spec()
            .get("/recipes")
            .expectStatus(200)
            .expectHeaderContains("content-type", "application/json");
    });
});

describe("[Pactum] PUT /update_recipe/:id", () => {
    it("Success: returns 200 with message and updated recipe payload", async () => {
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

        await spec()
            .put("/update_recipe/1")
            .withJson(payload)
            .expectStatus(200)
            .expectJson("message", "Recipe updated successfully!")
            .expectJson("recipe.id", "1")
            .expectJson("recipe.name", "New Name")
            .expectJson("recipe.description", "New Desc")
            .expectJson("recipe.timeRequired", "30 mins")
            .expectJson("recipe.servings", 4)
            .expectJson("recipe.difficulty", "Hard")
            .expectJson("recipe.ingredients", ["flour", "water"])
            .expectJson("recipe.steps", ["knead", "bake"]);

        expect(fs.readFile).toHaveBeenCalledTimes(1);
        expect(fs.writeFile).toHaveBeenCalledTimes(1);
    });

    it('Error: returns "No recipes file found." when recipes file missing', async () => {
        fs.readFile.mockRejectedValueOnce({ code: "ENOENT" });

        await spec()
            .put("/update_recipe/1")
            .withJson({ name: "Does not matter" })
            .expectStatus(404)
            .expectJson({ message: "No recipes file found." });

        expect(fs.writeFile).not.toHaveBeenCalled();
    });

    it('Error: returns "Recipe not found for that id." when id does not exist', async () => {
        fs.readFile.mockResolvedValueOnce(
            JSON.stringify([{ id: "abc", name: "R1", ingredients: [], steps: [] }])
        );

        await spec()
            .put("/update_recipe/does-not-exist")
            .withJson({ name: "New" })
            .expectStatus(404)
            .expectJson({ message: "Recipe not found for that id." });

        expect(fs.writeFile).not.toHaveBeenCalled();
    });

    it("Error 500: returns 500 when writeFile fails", async () => {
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

        await spec()
            .put("/update_recipe/1")
            .withJson({ name: "Updated" })
            .expectStatus(500)
            .expectJson({ message: "Write failed" });
    });
});

describe("[Pactum] Server startup branches (index.js)", () => {
    beforeAll(async () => {
        try {
            const running = require("../index.js");
            if (running && running.server && typeof running.server.close === "function") {
                await new Promise((res) => running.server.close(res));
            }
        } catch { }
        jest.resetModules();
        try {
            delete require.cache[require.resolve("../index.js")];
        } catch { }
    });

    afterEach(() => {
        jest.resetModules();
        jest.dontMock("express");
        jest.restoreAllMocks();
    });

    it("Uses fallback port 5050 when PORT not set and logs localhost", async () => {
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
            try { delete require.cache[require.resolve("../index.js")]; } catch { }
            mod = require("../index.js");
        });

        await new Promise((r) => setImmediate(r));
        expect(logSpy).toHaveBeenCalled();
        const msg = logSpy.mock.calls.find(([m]) => String(m).includes("Demo project at:"))?.[0] || "";
        expect(String(msg)).toContain("http://localhost:5050");
        mod.server && typeof mod.server.close === "function" && mod.server.close();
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
            try { delete require.cache[require.resolve("../index.js")]; } catch { }
            mod = require("../index.js");
        });

        await new Promise((r) => setImmediate(r));
        expect(logSpy).toHaveBeenCalled();
        const msg = logSpy.mock.calls.find(([m]) => String(m).includes("Demo project at:"))?.[0] || "";
        expect(String(msg)).toContain("http://1.2.3.4:7777");
        mod.server && typeof mod.server.close === "function" && mod.server.close();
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
            try { delete require.cache[require.resolve("../index.js")]; } catch { }
            mod = require("../index.js");
        });

        await new Promise((r) => setImmediate(r));
        const hasDemoLog = logSpy.mock.calls.some(([m]) => String(m).includes("Demo project at:"));
        expect(hasDemoLog).toBe(false);
        mod.server && typeof mod.server.close === "function" && mod.server.close();
    });
});
