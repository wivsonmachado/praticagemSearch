const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const test = require('node:test')
const vm = require('node:vm')

const script = readFileSync(join(__dirname, '../public/js/findVessel.js'), 'utf8')
const tick = () => new Promise(resolve => setImmediate(resolve))

function loadPage() {
    const input = new EventTarget()
    input.value = ''
    const requests = []
    const menu = {
        items: [],
        autocomplete(options) {
            this.options = options
        },
        triggerHandler(event) {
            assert.equal(event, 'keyup')
            this.items = Array.from(this.options.source, item => item.nomeNavio)
        },
        dropdown(action) {
            assert.equal(action, 'hide')
            this.items = []
        }
    }
    const document = {
        activeElement: input,
        getElementById: () => input,
        querySelector: selector => selector === '#navio' ? input : { appendChild() {} },
        getElementsByClassName: () => [],
        createElement: () => ({ appendChild() {} }),
        createTextNode: text => text
    }
    vm.runInNewContext(script, {
        document, Event, $: () => menu,
        fetch: async url => {
            requests.push(url)
            return { json: async () => ['ANA MARIA', 'MARIA', 'MARIA', 'MARE 2']
                .map(nomeNavio => ({ nomeNavio, manobra: 'E' })) }
        }
    })
    function edit(value) {
        input.value = value
        input.dispatchEvent(new Event('input'))
    }
    return { input, menu, requests, edit }
}

test('abre a lista sem eventos de teclado, mesmo ao digitar antes da resposta', async () => {
    const { edit, menu, requests } = loadPage()
    edit('m')
    edit('ma')
    await tick()
    assert.deepEqual(menu.items, ['MARE 2', 'MARIA', 'ANA MARIA'])
    edit('mare 2')
    assert.deepEqual(menu.items, ['MARE 2'])
    edit('mar')
    assert.deepEqual(menu.items, ['MARE 2', 'MARIA', 'ANA MARIA'])
    edit('xyz')
    assert.deepEqual(menu.items, [])
    edit('ana')
    assert.deepEqual(menu.items, ['ANA MARIA'])
    edit('')
    assert.deepEqual(menu.items, [])
    assert.deepEqual(requests, ['/json'])
})

test('Enter respeita a composição e fecha as sugestões após a busca', async () => {
    const { input, edit, menu, requests } = loadPage()
    await tick()
    edit('maria')
    const enter = isComposing => Object.assign(new Event('keydown'), { key: 'Enter', isComposing })
    input.dispatchEvent(enter(true))
    assert.equal(requests.length, 1)
    input.dispatchEvent(enter(false))
    await tick()
    assert.deepEqual(requests, ['/json', '/json'])
    assert.deepEqual(menu.items, [])
    assert.equal(input.value, '')
})

test('selecionar um navio não apaga o texto digitado durante a busca', async () => {
    const { input, edit, menu, requests } = loadPage()
    await tick()
    edit('ma')
    input.value = 'MARIA'
    menu.options.onSelectItem({ label: 'MARIA' }, input)
    edit('ana')
    await tick()
    assert.deepEqual(requests, ['/json', '/json'])
    assert.deepEqual(menu.items, ['ANA MARIA'])
    assert.equal(input.value, 'ana')
})
