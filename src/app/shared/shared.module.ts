import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { CabecalhoPaginaComponent } from './components/cabecalho-pagina/cabecalho-pagina.component';
import { CampoMoedaComponent } from './components/campo-moeda/campo-moeda.component';
import { CarregamentoGlobalComponent } from './components/carregamento-global/carregamento-global.component';
import { ConfirmacaoModalComponent } from './components/confirmacao-modal/confirmacao-modal.component';
import { ErroCampoComponent } from './components/erro-campo/erro-campo.component';
import { MensagemComponent } from './components/mensagem/mensagem.component';
import { MensagemAlertaComponent } from './components/mensagem-alerta/mensagem-alerta.component';
import { DataBrPipe } from './pipes/data-br.pipe';
import { MoedaBrlPipe } from './pipes/moeda-brl.pipe';

const COMPONENTES = [
  CabecalhoPaginaComponent,
  CampoMoedaComponent,
  CarregamentoGlobalComponent,
  ConfirmacaoModalComponent,
  ErroCampoComponent,
  MensagemComponent,
  MensagemAlertaComponent,
];
const PIPES = [DataBrPipe, MoedaBrlPipe];

@NgModule({
  declarations: [...COMPONENTES, ...PIPES],
  // De propósito, só Reactive Forms (ver .claude/rules/arquitetura.md).
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  exports: [CommonModule, ReactiveFormsModule, RouterModule, ...COMPONENTES, ...PIPES],
})
export class SharedModule {}
