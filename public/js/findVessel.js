function returnSwitch(i) {
    let divPai = document.querySelector('#res')
    let divFilho = document.createElement('div')
    let divNeto = document.createElement('p')
    let texto
    switch (i.manobra) {
        case 'E':
            texto = document.createTextNode(`O navio ${i.nomeNavio} está com prático marcado para ${i.dataHora}hs, realizará uma entrada para ${i.para}.`)

            divFilho.className = 'resultado'
            divNeto.appendChild(texto)
            divFilho.appendChild(divNeto)
            divPai.appendChild(divFilho)
            //console.log(`O navio ${i.nomeNavio} está com prático marcado para ${i.dataHora}hs, realizará uma ${i.manobra} para ${i.para}.`)
            break
        case 'M':
            texto = document.createTextNode(`O navio ${i.nomeNavio} está com prático marcado para ${i.dataHora}hs, realizará uma mudança de ${i.de} para ${i.para}.`)

            divFilho.className = 'resultado'
            divNeto.appendChild(texto)
            divFilho.appendChild(divNeto)
            divPai.appendChild(divFilho)
            //console.log(`O navio ${i.nomeNavio} está com prático marcado para ${i.dataHora}hs, realizará uma ${i.manobra} de ${i.de} para ${i.para}.`)
            break
        case 'S':
            texto = document.createTextNode(`O navio ${i.nomeNavio} está com prático marcado para ${i.dataHora}hs, realizará uma saída de ${i.de}.`)

            divFilho.className = 'resultado'
            divNeto.appendChild(texto)
            divFilho.appendChild(divNeto)
            divPai.appendChild(divFilho)
            //console.log(`O navio ${i.nomeNavio} está com prático marcado para ${i.dataHora}hs, realizará uma ${i.manobra} de ${i.de}.`)
            break
    }
}



function vessel() {
    const shipName = input.value
    if (shipName !== "") {
        let divRes = document.querySelector('#res')
        divRes.innerHTML = '<div class="spinner-border text-danger" role="status"><span class="sr-only">Searching...</span></div>'
        let divTotal = document.getElementsByClassName('resultado').length
        for (let i = divTotal; i > -1; i--) {
            let el = document.getElementsByClassName('resultado')[i]
            if (el) {
                el.remove()
            }
        }
        const ship = shipName.toUpperCase().trim()
        let buscaIndex
        fetch('/json').then((res) => res.json())
            .then(json => {
                divRes.innerHTML = ''
                if (input.value === shipName) {
                    input.value = ''
                    input.dispatchEvent(new Event('input'))
                }
                buscaIndex = json
                function retornaTrueOrFalse() {
                    if (buscaIndex.findIndex(i => i.nomeNavio === ship) < 0) {
                        return false
                    } else {
                        return true
                    }
                }
                if (retornaTrueOrFalse()) {
                    const navioEncontrado = buscaIndex.filter((i) => i.nomeNavio === ship)
                    //console.log(navioEncontrado)
                    if (navioEncontrado.length > 1) {
                        let dataHoraAtual = ''
                        navioEncontrado.forEach((i) => {
                            if (dataHoraAtual !== i.dataHora) {
                                returnSwitch(i)
                            }
                            dataHoraAtual = i.dataHora
                        })
                    } else {
                        navioEncontrado.forEach((i) => {
                            returnSwitch(i)
                        })
                    }
                } else {
                    let divPai = document.querySelector('#res')
                    let divFilho = document.createElement('div')
                    let divNeto = document.createElement('p')
                    let texto
                    texto = document.createTextNode(`Até o momento o navio ${ship} não foi adicionado à lista da praticagem-rj.`)

                    divFilho.className = 'resultado'
                    divNeto.appendChild(texto)
                    divFilho.appendChild(divNeto)
                    divPai.appendChild(divFilho)
                    //alert('Navio não encontrado') 
                    //console.log('Navio não encontrado')
                }
            }).catch((error) => console.log(error.message))
    } else {
        alert("Insira o nome de um navio")
    }


}

const input = document.getElementById('navio')

input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.isComposing) {
        vessel()
    }
})

fetch('/json').then((res) => res.json())
    .then(json => {
        const names = [...new Set(json.map(i => i.nomeNavio))].sort()
        const suggestions = []
        const field = $('#navio')
        field.autocomplete({
            source: suggestions,
            highlightClass: 'text-danger',
            label: 'nomeNavio',
            treshold: 1,
            onSelectItem: vessel,
            maximumItems: 0
        })

        function updateSuggestions() {
            const query = input.value.toUpperCase()
            const otherMatches = []
            suggestions.length = 0
            if (query) {
                for (const nomeNavio of names) {
                    const position = nomeNavio.toUpperCase().indexOf(query)
                    if (position === 0) {
                        suggestions.push({ nomeNavio })
                    } else if (position > 0) {
                        otherMatches.push({ nomeNavio })
                    }
                }
                suggestions.push(...otherMatches)
            }

            // O plugin abre a lista no keyup, que pode faltar em teclados virtuais.
            if (suggestions.length) {
                field.triggerHandler('keyup')
            } else {
                field.dropdown('hide')
            }
        }

        input.addEventListener('input', updateSuggestions)
        if (input.value && document.activeElement === input) {
            updateSuggestions()
        }
    }).catch(err => console.log(err))
