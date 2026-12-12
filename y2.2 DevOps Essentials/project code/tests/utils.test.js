jest.mock('fs', () => ({
    promises: {
        readFile: jest.fn(),
        writeFile: jest.fn(),
    },
}));

const fs = require('fs').promises;
const { updateRecipe } = require('../utils/ZavierLamUtil');

describe('Positive and negative backend tests', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('Backend success case 1: returns 200 with message and updated recipe payload and writes updated recipes.json', async () => {
        const mockRecipes = [
            {
                id: '1',
                name: 'Old Name',
                description: 'Old Desc',
                timeRequired: '20 minutes',
                servings: 2,
                difficulty: 'Easy',
                ingredients: ['salt'],
                steps: ['mix'],
            },
            {
                id: '2',
                name: 'Other',
                description: 'Other Desc',
                timeRequired: '10 minutes',
                servings: 1,
                difficulty: 'Medium',
                ingredients: ['x'],
                steps: ['y'],
            },
        ];

        fs.readFile.mockResolvedValueOnce(JSON.stringify(mockRecipes));
        fs.writeFile.mockResolvedValueOnce();

        const req = {
            params: { id: '1' },
            body: {
                name: 'New Name',
                description: 'New Desc',
                timeRequired: '30 mins',
                servings: 4,
                difficulty: 'Hard',
                ingredients: ['flour', 'water'],
                steps: ['knead', 'bake'],
            },
        };

        const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

        await updateRecipe(req, res);

        expect(fs.readFile).toHaveBeenCalledTimes(1);
        expect(fs.writeFile).toHaveBeenCalledTimes(1);

        const [writtenPath, writtenContent, writtenEncoding] = fs.writeFile.mock.calls[0];
        expect(writtenEncoding).toBe('utf8');

        const writtenJson = JSON.parse(writtenContent);
        expect(writtenJson).toHaveLength(2);
        expect(writtenJson.find(r => String(r.id) === '1').name).toBe('New Name');

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
            message: 'Recipe updated successfully!',
            recipe: expect.objectContaining({
                id: '1',
                name: 'New Name',
                description: 'New Desc',
                timeRequired: '30 mins',
                servings: 4,
                difficulty: 'Hard',
                ingredients: ['flour', 'water'],
                steps: ['knead', 'bake'],
            }),
        });

        expect(typeof writtenPath).toBe('string');
    });

    it('Backend success case 2 (partial update): keeps existing fields when body values are null/undefined; keeps arrays when ingredients/steps are not arrays', async () => {
        const mockRecipes = [
            {
                id: 10,
                name: 'Original',
                description: 'Original Desc',
                timeRequired: '1 hour',
                servings: 3,
                difficulty: 'Medium',
                ingredients: ['a', 'b'],
                steps: ['s1', 's2'],
            },
        ];

        fs.readFile.mockResolvedValueOnce(JSON.stringify(mockRecipes));
        fs.writeFile.mockResolvedValueOnce();

        const req = {
            params: { id: '10' },
            body: {
                name: undefined,
                description: null,
                timeRequired: '45 minutes',
                ingredients: 'not-an-array',
                steps: { bad: true },
            },
        };

        const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
        await updateRecipe(req, res);

        const writtenContent = fs.writeFile.mock.calls[0][1];
        const writtenJson = JSON.parse(writtenContent);

        expect(writtenJson[0].name).toBe('Original');
        expect(writtenJson[0].description).toBe('Original Desc');
        expect(writtenJson[0].timeRequired).toBe('45 minutes');
        expect(writtenJson[0].ingredients).toEqual(['a', 'b']);
        expect(writtenJson[0].steps).toEqual(['s1', 's2']);

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
            message: 'Recipe updated successfully!',
            recipe: expect.objectContaining({
                id: 10,
                timeRequired: '45 minutes',
                ingredients: ['a', 'b'],
                steps: ['s1', 's2'],
            }),
        });
    });



    it('Backend error case 1: returns "No recipes file found." when readFile fails (e.g., missing file)', async () => {
        fs.readFile.mockRejectedValueOnce({ code: 'ENOENT' });

        const req = {
            params: { id: '1' },
            body: { name: 'Does not matter' },
        };
        const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
        await updateRecipe(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({ message: 'No recipes file found.' });

        expect(fs.writeFile).not.toHaveBeenCalled();
    });

    it('Backend error case 2: returns "Recipe not found for that id." when id is not in recipes list', async () => {
        const mockRecipes = [
            { id: 'abc', name: 'R1', ingredients: [], steps: [] },
        ];

        fs.readFile.mockResolvedValueOnce(JSON.stringify(mockRecipes));

        const req = {
            params: { id: 'does-not-exist' },
            body: { name: 'New' },
        };
        const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

        await updateRecipe(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({ message: 'Recipe not found for that id.' });

        expect(fs.writeFile).not.toHaveBeenCalled();
    });

    it('Backend error case 3: returns 500 with server error message when writeFile fails', async () => {
        const mockRecipes = [
            {
                id: '1',
                name: 'A',
                description: 'B',
                timeRequired: '10 mins',
                servings: 1,
                difficulty: 'Easy',
                ingredients: ['x'],
                steps: ['y'],
            },
        ];

        fs.readFile.mockResolvedValueOnce(JSON.stringify(mockRecipes));
        fs.writeFile.mockRejectedValueOnce(new Error('Write failed'));

        const req = {
            params: { id: '1' },
            body: { name: 'Updated' },
        };
        const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
        const spy = jest.spyOn(console, 'error').mockImplementation(() => { });

        await updateRecipe(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({ message: 'Write failed' });
    });
});

describe('Edge cases', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('Edge case: returns 500 when recipes.json contains invalid JSON (parse error)', async () => {
        fs.readFile.mockResolvedValueOnce("{invalid json}");

        const req = {
            params: { id: '1' },
            body: { name: 'Updated' },
        };
        const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

        await updateRecipe(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ message: expect.any(String) }));
        expect(fs.writeFile).not.toHaveBeenCalled();
    });

    it('Edge case: returns 500 when recipes.json is valid JSON but not an array (e.g., object)', async () => {
        fs.readFile.mockResolvedValueOnce(JSON.stringify({ recipes: [] }));

        const req = {
            params: { id: '1' },
            body: { name: 'Updated' },
        };
        const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

        await updateRecipe(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ message: expect.any(String) }));
        expect(fs.writeFile).not.toHaveBeenCalled();
    });

    it('Edge case: returns "Recipe not found for that id." when recipes.json is an empty array', async () => {
        fs.readFile.mockResolvedValueOnce(JSON.stringify([]));

        const req = {
            params: { id: '1' },
            body: { name: 'Updated' },
        };
        const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

        await updateRecipe(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({ message: 'Recipe not found for that id.' });
        expect(fs.writeFile).not.toHaveBeenCalled();
    });

    it('Edge case: returns 500 when readFile fails with permission error (EACCES)', async () => {
        fs.readFile.mockRejectedValueOnce({ code: 'EACCES' });

        const req = {
            params: { id: '1' },
            body: { name: 'Updated' },
        };
        const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

        await updateRecipe(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ message: expect.any(String) }));
        expect(fs.writeFile).not.toHaveBeenCalled();
    });
});