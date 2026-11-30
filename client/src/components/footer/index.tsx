export function Footer() {
  return (
    <footer className="inova-footer">
      <div className="inova-footer-columns">
        <div>
          <img src="/assets/images/logo.png" alt="InovaTech" className="footer-logo" />
          <p>Onde a tecnologia e a conveniência se encontram</p>
        </div>
        <div>
          <h5>Sobre Nós</h5>
          <p>CNPJ: 12.345.678/0001-90</p>
          <p>Telefone: (11) 4002-8922</p>
          <p>E-mail: contato@inovatech.com.br</p>
          <p>Endereço: Av. Tecnologia, 1234 - Bairro Inovação, Pato Branco - PR</p>
        </div>
        <div>
          <h5>Dúvidas</h5>
          <p>Suporte</p>
          <p>Segurança</p>
          <p>Pagamento</p>
          <p>Entrega</p>
        </div>
        <div>
          <h5>Formas de pagamento</h5>
          <img src="/assets/images/payments.png" alt="Formas de pagamento" />
        </div>
      </div>
      <div className="inova-copyright">Copyright © - InovaTech todos os direitos reservados</div>
    </footer>
  );
}
