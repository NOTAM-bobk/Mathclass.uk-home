import{Eo as e,Xn as t,Zn as n,bo as r,fs as i,go as a,vl as o,vo as s}from"./index-Dqhk25Ub.js";import"./RewardsPanel-cnB1eIyI.js";var c=class extends n{constructor(...e){super(...e),this.rewards=[],this.signedIn=!1,this.handleRewardsChanged=e=>{this.rewards=e.detail.rewards,this.hasClaimable()||this.close()}}modalConfig(){return{maxWidth:`620px`}}openWithRewards(e,t){this.rewards=e,this.signedIn=t,this.open()}hasClaimable(){return this.rewards.some(o)}open(e){this.hasClaimable()&&super.open(e)}renderHeaderSlot(){return t({title:i(`rewards_modal.title`),onBack:()=>this.close(),ariaLabel:i(`common.back`)})}renderBody(){return e`
      <div class="p-6">
        <rewards-panel
          .rewards=${this.rewards}
          .signedIn=${this.signedIn}
          @rewards-changed=${this.handleRewardsChanged}
        ></rewards-panel>
      </div>
    `}};a([s()],c.prototype,`rewards`,void 0),a([s()],c.prototype,`signedIn`,void 0),c=a([r(`rewards-modal`)],c);export{c as RewardsModal};